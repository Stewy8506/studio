import type { Sensor, SensorDataPoint, SensorStatus } from './types';

const SENSORS: Sensor[] = [
  {
    id: 'voltage-1',
    name: 'Output Voltage',
    type: 'voltage',
    value: 0,
    unit: 'V',
    status: 'ok',
    thresholds: { lower: 220, upper: 250 },
  },
  {
    id: 'current-1',
    name: 'Output Current',
    type: 'current',
    value: 0,
    unit: 'A',
    status: 'ok',
    thresholds: { lower: 0, upper: 20 },
  },
  {
    id: 'power-1',
    name: 'Output Power',
    type: 'power',
    value: 0,
    unit: 'W',
    status: 'ok',
    thresholds: { lower: 0, upper: 4500 },
  },
];

const getSensorStatus = (value: number, thresholds: Sensor['thresholds']): SensorStatus => {
  if (thresholds.upper !== null && value > thresholds.upper) return 'critical';
  if (thresholds.lower !== null && value < thresholds.lower) return 'critical';
  if (thresholds.upper !== null && value > thresholds.upper * 0.9) return 'warning';
  if (thresholds.lower !== null && value < thresholds.lower * 1.1) return 'warning';
  return 'ok';
};


export function getSensors(): Sensor[] {
    // This function can be used to get the initial sensor configuration
    return SENSORS;
}

export function updateSensorStatus(sensors: Sensor[]): Sensor[] {
  return sensors.map(sensor => {
    return {
      ...sensor,
      status: getSensorStatus(sensor.value, sensor.thresholds),
    };
  });
}
