'use client';

import { useState, useEffect } from 'react';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import { getSensors, updateSensorStatus } from '@/lib/data';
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
  const [configuringSensor, setConfiguringSensor] = useState<Sensor | null>(null);
  const [isRealtimeActive, setIsRealtimeActive] = useState(false);

  useEffect(() => {
    if (!isRealtimeActive) return;

    const unsubscribes = sensors.map(sensor => {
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

        if (data.length > 0) {
            setSensors(prevSensors => {
                const newSensors = prevSensors.map(s => 
                    s.id === sensor.id ? { ...s, value: data[data.length-1].value } : s
                );
                return updateSensorStatus(newSensors);
            });
        }

        setSensorData(prevData => {
            const newMap = new Map(prevData);
            newMap.set(sensor.id, data);
            return newMap;
        });
      }, (error) => {
          console.error(`Error fetching data for sensor ${sensor.id}:`, error);
      });
    });

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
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

  return (
    <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14 flex-1">
        <Header 
            isRealtimeActive={isRealtimeActive}
            onRealtimeChange={setIsRealtimeActive}
        />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
                {sensors.map(sensor => (
                <SensorCard
                    key={sensor.id}
                    sensor={sensor}
                    onConfigureClick={handleConfigureClick}
                />
                ))}
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
                {sensors.map(sensor => (
                    <TimeSeriesChart
                        key={sensor.id}
                        data={sensorData.get(sensor.id) || []}
                        title={sensor.name}
                        description={`Real-time ${sensor.type} readings.`}
                        unit={sensor.unit}
                    />
                ))}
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
