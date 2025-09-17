'use client';

import { useState, useEffect } from 'react';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import { updateSensors, getNewDataPoint } from '@/lib/data';
import { useInterval } from '@/hooks/use-interval';
import { SensorCard } from './sensor-card';
import { TimeSeriesChart } from './time-series-chart';
import { AlertConfigModal } from './alert-config-modal';
import { Header } from './header';

interface DashboardClientProps {
  initialSensors: Sensor[];
  initialSensorData: Map<string, SensorDataPoint[]>;
}

export default function DashboardClient({
  initialSensors,
  initialSensorData,
}: DashboardClientProps) {
  const [sensors, setSensors] = useState<Sensor[]>(initialSensors);
  const [sensorData, setSensorData] = useState(new Map(initialSensorData));
  const [configuringSensor, setConfiguringSensor] = useState<Sensor | null>(null);
  const [isRealtimeActive, setIsRealtimeActive] = useState(false);

  useInterval(() => {
    if (!isRealtimeActive) return;

    const updatedSensors = updateSensors(sensors);
    setSensors(updatedSensors);

    const newSensorData = new Map(sensorData);
    updatedSensors.forEach(sensor => {
      const data = newSensorData.get(sensor.id) || [];
      const newDataPoint = getNewDataPoint(sensor.value, sensor.type);
      const updatedData = [...data.slice(1), newDataPoint];
      newSensorData.set(sensor.id, updatedData);
    });
    setSensorData(newSensorData);
  }, 2000);

  const handleConfigureClick = (sensor: Sensor) => {
    setConfiguringSensor(sensor);
  };
  
  const handleCloseModal = () => {
    setConfiguringSensor(null);
  };

  const handleSaveThresholds = (sensorId: string, thresholds: { lower: number | null, upper: number | null }) => {
    setSensors(prevSensors => 
        prevSensors.map(s => 
            s.id === sensorId ? { ...s, thresholds } : s
        )
    );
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
