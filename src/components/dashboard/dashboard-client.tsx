'use client';

import { useState, useEffect } from 'react';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import { updateSensors, getNewDataPoint } from '@/lib/data';
import { useInterval } from '@/hooks/use-interval';
import { SensorCard } from './sensor-card';
import { TimeSeriesChart } from './time-series-chart';
import { AlertConfigModal } from './alert-config-modal';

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

  useInterval(() => {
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

  const microgridSensors = sensors.filter(s =>
    ['voltage', 'current', 'power'].includes(s.type)
  );
  const environmentSensors = sensors.filter(
    s => !['voltage', 'current', 'power'].includes(s.type)
  );

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {microgridSensors.map(sensor => (
          <SensorCard
            key={sensor.id}
            sensor={sensor}
            onConfigureClick={handleConfigureClick}
          />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
         {microgridSensors.map(sensor => (
            <TimeSeriesChart
                key={sensor.id}
                data={sensorData.get(sensor.id) || []}
                title={sensor.name}
                description={`Real-time ${sensor.type} readings.`}
                unit={sensor.unit}
            />
         ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {environmentSensors.map(sensor => (
            <SensorCard
                key={sensor.id}
                sensor={sensor}
                onConfigureClick={handleConfigureClick}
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
    </>
  );
}
