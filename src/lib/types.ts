export type SensorType =
  | 'voltage'
  | 'current'
  | 'power'
  | 'temperature'
  | 'humidity'
  | 'air-flow';

export type SensorStatus = 'ok' | 'warning' | 'critical';

export interface Sensor {
  id: string;
  name: string;
  type: SensorType;
  value: number;
  unit: string;
  status: SensorStatus;
  thresholds: {
    lower: number | null;
    upper: number | null;
  };
}

export interface SensorDataPoint {
  time: string;
  value: number;
}

export interface RealtimeSwitchProps {
    isRealtimeActive: boolean;
    onRealtimeChange: (isActive: boolean) => void;
}
