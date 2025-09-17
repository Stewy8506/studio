import type { Sensor, SensorDataPoint, SensorStatus } from './types';

const SENSORS: Sensor[] = [
  {
    id: 'voltage-1',
    name: 'Microgrid Voltage',
    type: 'voltage',
    value: 239.8,
    unit: 'V',
    status: 'ok',
    thresholds: { lower: 220, upper: 250 },
  },
  {
    id: 'current-1',
    name: 'Microgrid Current',
    type: 'current',
    value: 14.5,
    unit: 'A',
    status: 'ok',
    thresholds: { lower: 0, upper: 20 },
  },
  {
    id: 'power-1',
    name: 'Microgrid Power',
    type: 'power',
    value: 3.47,
    unit: 'kW',
    status: 'ok',
    thresholds: { lower: 0, upper: 5 },
  },
  {
    id: 'temp-1',
    name: 'Server Room Temp',
    type: 'temperature',
    value: 22.1,
    unit: '°C',
    status: 'ok',
    thresholds: { lower: 18, upper: 27 },
  },
  {
    id: 'humidity-1',
    name: 'Server Room Humidity',
    type: 'humidity',
    value: 45.2,
    unit: '%',
    status: 'ok',
    thresholds: { lower: 30, upper: 60 },
  },
  {
    id: 'air-flow-1',
    name: 'HVAC Air Flow',
    type: 'air-flow',
    value: 5.2,
    unit: 'm/s',
    status: 'ok',
    thresholds: { lower: 2, upper: 10 },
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
  return SENSORS.map(sensor => {
    const newValue = generateNewValue(sensor.value, sensor.type);
    return {
      ...sensor,
      value: newValue,
      status: getSensorStatus(newValue, sensor.thresholds),
    };
  });
}

export function updateSensors(sensors: Sensor[]): Sensor[] {
  return sensors.map(sensor => {
    const newValue = generateNewValue(sensor.value, sensor.type);
    return {
      ...sensor,
      value: newValue,
      status: getSensorStatus(newValue, sensor.thresholds),
    };
  });
}

function generateNewValue(currentValue: number, type: Sensor['type']): number {
    let change;
    switch(type) {
        case 'voltage': change = (Math.random() - 0.5) * 0.5; break;
        case 'current': change = (Math.random() - 0.5) * 0.2; break;
        case 'power': change = (Math.random() - 0.5) * 0.05; break;
        case 'temperature': change = (Math.random() - 0.5) * 0.2; break;
        case 'humidity': change = (Math.random() - 0.5) * 0.5; break;
        case 'air-flow': change = (Math.random() - 0.5) * 0.1; break;
        default: change = 0;
    }
    const newValue = currentValue + change;
    return parseFloat(Math.max(0, newValue).toFixed(2));
}

export function getSensorTimeSeriesData(
  sensorId: string,
  count = 20
): SensorDataPoint[] {
  const sensor = SENSORS.find(s => s.id === sensorId);
  if (!sensor) return [];

  const data: SensorDataPoint[] = [];
  let currentValue = sensor.value;
  const now = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 5000);
    data.push({
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      value: currentValue,
    });
    currentValue = generateNewValue(currentValue, sensor.type);
  }
  return data;
}

export function getNewDataPoint(currentValue: number, type: Sensor['type']): SensorDataPoint {
    const newValue = generateNewValue(currentValue, type);
    return {
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        value: newValue,
    };
}
