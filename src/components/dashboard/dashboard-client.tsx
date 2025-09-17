'use client';

import { useState, useEffect } from 'react';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import { updateSensorStatus } from '@/lib/data';
import { SensorCard } from './sensor-card';
import { TimeSeriesChart } from './time-series-chart';
import { AlertConfigModal } from './alert-config-modal';
import { Header } from './header';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, off, query, limitToLast, orderByChild } from 'firebase/database';

interface DashboardClientProps {
  initialSensors: Sensor[];
}

export default function DashboardClient({
  initialSensors,
}: DashboardClientProps) {
  const [sensors, setSensors] = useState<Sensor[]>(initialSensors);
  const [sensorData, setSensorData] = useState<Map<string, SensorDataPoint[]>>(new Map());
  const [configuringSensor, setConfiguringSensor] = useState<Sensor | null>(null);
  const [isRealtimeActive, setIsRealtimeActive] = useState(false);

  useEffect(() => {
    if (!isRealtimeActive) return;

    // Listen to the root of your database, but only for the very last entry.
    const dbRef = ref(rtdb, '/');
    const recentReadingsQuery = query(dbRef, limitToLast(1));

    const unsubscribe = onValue(recentReadingsQuery, (snapshot) => {
      const data = snapshot.val();
      if (!data) return;

      // The snapshot will contain one key (the latest push ID). Get its value.
      const latestPushId = Object.keys(data)[0];
      const latestReading = data[latestPushId];

      if (!latestReading) return;

      const now = new Date();
      const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setSensors(prevSensors => {
        let newSensors = prevSensors.map(s => {
          let newValue = s.value;
          // Assuming latestReading keys match sensor types (e.g., latestReading.voltage)
          if (latestReading[s.type] !== undefined) {
            newValue = latestReading[s.type];
          }
          return { ...s, value: newValue };
        });

        // Calculate power if voltage and current are available
        const voltageSensor = newSensors.find(s => s.type === 'voltage');
        const currentSensor = newSensors.find(s => s.type === 'current');

        if (voltageSensor && currentSensor) {
            const powerValue = voltageSensor.value * currentSensor.value;
            newSensors = newSensors.map(s =>
                s.type === 'power' ? { ...s, value: parseFloat(powerValue.toFixed(2)) } : s
            );
        }
        return updateSensorStatus(newSensors);
      });

      // Update time-series data for charts
      setSensorData(prevData => {
        const newMap = new Map(prevData);
        sensors.forEach(sensor => {
            // Re-find the latest sensor value from the updated sensors state
            const latestValue = sensors.find(s => s.id === sensor.id)?.value ?? 0;
            // Only update the chart if the value for its type exists in the latest reading from RTDB, or if it's the calculated power sensor
            if (latestReading[sensor.type] !== undefined || sensor.type === 'power') {
                const currentData = newMap.get(sensor.id) || [];
                const newDataPoint: SensorDataPoint = {
                    time: currentTime,
                    value: latestValue,
                };
                const updatedData = [...currentData, newDataPoint].slice(-20); // Keep last 20 points
                newMap.set(sensor.id, updatedData);
            }
        });
        return newMap;
      });

    }, (error) => {
      console.error("Error fetching data from Realtime Database:", error);
    });


    return () => {
      off(dbRef);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRealtimeActive, sensors]);


  const handleConfigureClick = (sensor: Sensor) => {
    setConfiguringSensor(sensor);
  };
  
  const handleCloseModal = () => {
    setConfiguringSensor(null);
  };

  const handleSaveThresholds = (sensorId: string, thresholds: { lower: number | null, upper: number | null }) => {
    setSensors(prevSensors => {
        const newSensors = prevSensors.map(s => 
            s.id === sensorId ? { ...s, thresholds } : s
        );
        return updateSensorStatus(newSensors);
    });
  };

  const powerSensor = sensors.find(s => s.type === 'power');

  return (
    <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14 flex-1">
        <Header 
            isRealtimeActive={isRealtimeActive}
            onRealtimeChange={setIsRealtimeActive}
        />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
                {sensors.map(sensor => (
                <SensorCard
                    key={sensor.id}
                    sensor={sensor}
                    onConfigureClick={handleConfigureClick}
                />
                ))}
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
                {sensors.filter(s => s.type === 'voltage').map(sensor => (
                    <TimeSeriesChart
                        key={sensor.id}
                        data={sensorData.get(sensor.id) || []}
                        title={sensor.name}
                        description={`Real-time ${sensor.type} readings.`}
                        unit={sensor.unit}
                    />
                ))}
                 {sensors.filter(s => s.type === 'current').map(sensor => (
                    <TimeSeriesChart
                        key={sensor.id}
                        data={sensorData.get(sensor.id) || []}
                        title={sensor.name}
                        description={`Real-time ${sensor.type} readings.`}
                        unit={sensor.unit}
                    />
                ))}
                {powerSensor && (
                    <TimeSeriesChart
                        key={powerSensor.id}
                        data={sensorData.get(powerSensor.id) || []}
                        title={powerSensor.name}
                        description={`Real-time ${powerSensor.type} readings.`}
                        unit={powerSensor.unit}
                    />
                )}
            </div>
            <AlertConfigModal
                isOpen={!!configuringSensor}
                onClose={handleCloseModal}
                sensor={configuringSensor}
                sensorData={configuringSensor ? sensorData.get(configuringSensor.id) || [] : []}
                onSave={handleSaveThresholds}
            />
        </main>
    </div>
  );
}
