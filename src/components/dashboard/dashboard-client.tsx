'use client';

import { useState, useEffect } from 'react';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import { updateSensorStatus } from '@/lib/data';
import { SensorCard } from './sensor-card';
import { TimeSeriesChart } from './time-series-chart';
import { AlertConfigModal } from './alert-config-modal';
import { Header } from './header';
import { rtdb } from '@/lib/firebase';
import { ref, onChildAdded, off, query, limitToLast } from 'firebase/database';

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

    const deviceId = 'device01';
    const telemetryRef = ref(rtdb, `devices/${deviceId}/telemetry`);
    const recentReadingsQuery = query(telemetryRef, limitToLast(50));

    const unsubscribe = onChildAdded(recentReadingsQuery, (snapshot) => {
      const reading = snapshot.val();
      if (!reading) return;

      const vrms = Number(reading.vrms ?? 0);
      const arms = Number(reading.arms ?? 0);
      const power = Number(reading.power ?? (vrms * arms));
      
      let ts = Date.now();
      if (reading.ts) {
        // Handle timestamp in seconds or milliseconds
        ts = Number(reading.ts) > 1e12 ? Number(reading.ts) : Number(reading.ts) * 1000;
      }
      const currentTime = new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setSensors(prevSensors => {
        const newSensors = prevSensors.map(s => {
          switch (s.type) {
            case 'voltage':
              return { ...s, value: parseFloat(vrms.toFixed(2)) };
            case 'current':
              return { ...s, value: parseFloat(arms.toFixed(2)) };
            case 'power':
              return { ...s, value: parseFloat(power.toFixed(2)) };
            default:
              return s;
          }
        });
        return updateSensorStatus(newSensors);
      });

      setSensorData(prevData => {
        const newMap = new Map(prevData);
        
        const sensorMap: Record<Sensor['type'], number> = {
            'voltage': vrms,
            'current': arms,
            'power': power,
            'temperature': 0, // Placeholder
            'humidity': 0, // Placeholder
            'air-flow': 0, // Placeholder
        };

        sensors.forEach(sensor => {
            const currentData = newMap.get(sensor.id) || [];
            const valueForSensor = sensorMap[sensor.type];
            if (valueForSensor !== undefined) {
                const newDataPoint: SensorDataPoint = {
                    time: currentTime,
                    value: parseFloat(valueForSensor.toFixed(2)),
                };
                const updatedData = [...currentData, newDataPoint].slice(-50); // Keep last 50 points
                newMap.set(sensor.id, updatedData);
            }
        });
        return newMap;
      });

    }, (error) => {
      console.error("Error fetching data from Realtime Database:", error);
    });

    return () => {
      // Detach the listener
      off(telemetryRef, 'child_added', unsubscribe);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRealtimeActive]);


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
