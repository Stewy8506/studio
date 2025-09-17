'use client';

import { useState, useEffect } from 'react';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import { updateSensorStatus } from '@/lib/data';
import { SensorCard } from './sensor-card';
import { TimeSeriesChart } from './time-series-chart';
import { AlertConfigModal } from './alert-config-modal';
import { Header } from './header';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';

interface DashboardClientProps {
  initialSensors: Sensor[];
}

export default function DashboardClient({
  initialSensors,
}: DashboardClientProps) {
  const [sensors, setSensors] = useState<Sensor[]>(initialSensors);
  const [sensorData, setSensorData] = useState<Map<string, SensorDataPoint[]>>(new Map());
  const [powerDataHistory, setPowerDataHistory] = useState<SensorDataPoint[]>([]);
  const [configuringSensor, setConfiguringSensor] = useState<Sensor | null>(null);
  const [isRealtimeActive, setIsRealtimeActive] = useState(false);

  useEffect(() => {
    if (!isRealtimeActive) return;

    const sensorListeners = sensors.filter(s => s.type === 'voltage' || s.type === 'current');

    const unsubscribes = sensorListeners.map(sensor => {
      const q = query(
        collection(db, 'sensors', sensor.id, 'data'),
        orderBy('time', 'desc'),
        limit(20)
      );

      return onSnapshot(q, (querySnapshot) => {
        const data: SensorDataPoint[] = [];
        querySnapshot.forEach((doc) => {
          const docData = doc.data();
          if (docData.time) { // Ensure timestamp exists
            const timestamp = docData.time.toDate();
            data.unshift({
              time: timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              value: docData.value,
            });
          }
        });

        setSensorData(prevData => {
            const newMap = new Map(prevData);
            newMap.set(sensor.id, data);
            return newMap;
        });

        if (data.length > 0) {
            setSensors(prevSensors => {
                const latestValue = data[data.length - 1].value;
                let newSensors = prevSensors.map(s => 
                    s.id === sensor.id ? { ...s, value: latestValue } : s
                );

                const voltageSensor = newSensors.find(s => s.type === 'voltage');
                const currentSensor = newSensors.find(s => s.type === 'current');
                
                if (voltageSensor && currentSensor && voltageSensor.value > 0 && currentSensor.value > 0) {
                    const powerValue = voltageSensor.value * currentSensor.value;
                    newSensors = newSensors.map(s => 
                        s.type === 'power' ? { ...s, value: parseFloat(powerValue.toFixed(2)) } : s
                    );

                    // Update power history
                    const latestTimestamp = data[data.length - 1].time;
                    const newPowerDataPoint = {
                        time: latestTimestamp,
                        value: parseFloat(powerValue.toFixed(2)),
                    };
                    
                    setPowerDataHistory(prevHistory => {
                        const newHistory = [...prevHistory, newPowerDataPoint];
                        // Keep history limited to the last 20 points
                        if (newHistory.length > 20) {
                            return newHistory.slice(newHistory.length - 20);
                        }
                        return newHistory;
                    });
                }

                return updateSensorStatus(newSensors);
            });
        }
      }, (error) => {
          console.error(`Error fetching data for sensor ${sensor.id}:`, error);
      });
    });

    return () => {
      unsubscribes.forEach(unsub => unsub());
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
                {powerSensor && (
                    <TimeSeriesChart
                        key={powerSensor.id}
                        data={powerDataHistory}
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
