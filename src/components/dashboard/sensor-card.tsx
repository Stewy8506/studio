'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Sensor } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  Thermometer,
  Zap,
  Waves,
  Gauge,
  Wind,
  Droplets,
  BellRing,
  Settings,
} from 'lucide-react';
import type { ElementType } from 'react';

const iconMap: Record<Sensor['type'], ElementType> = {
  voltage: Zap,
  current: Waves,
  power: Gauge,
  temperature: Thermometer,
  humidity: Droplets,
  'air-flow': Wind,
};

const statusColorMap: Record<Sensor['status'], string> = {
  ok: 'bg-green-500',
  warning: 'bg-yellow-500',
  critical: 'bg-red-500',
};

interface SensorCardProps {
  sensor: Sensor;
  onConfigureClick: (sensor: Sensor) => void;
}

export function SensorCard({ sensor, onConfigureClick }: SensorCardProps) {
  const Icon = iconMap[sensor.type] || BellRing;

  return (
    <Card className="flex flex-col bg-gradient-to-br from-card/80 to-card/50 backdrop-blur-sm border-white/10">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
        <div className="p-2 bg-primary/10 rounded-lg">
            <Icon className="h-6 w-6 text-primary" />
        </div>
        <div className="flex-1">
            <CardTitle className="text-lg font-bold">{sensor.name}</CardTitle>
            <CardDescription className="capitalize">{sensor.type}</CardDescription>
        </div>
        <div
          className={cn(
            'h-3 w-3 rounded-full animate-pulse',
            statusColorMap[sensor.status]
          )}
          title={`Status: ${sensor.status}`}
        />
      </CardHeader>
      <CardContent className="flex-1">
        <div className="text-4xl font-bold">
          {sensor.value}
          <span className="text-xl font-medium text-muted-foreground ml-1">
            {sensor.unit}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          variant="outline"
          className="w-full bg-transparent hover:bg-white/10"
          onClick={() => onConfigureClick(sensor)}
        >
          <Settings className="mr-2 h-4 w-4" />
          Configure Alerts
        </Button>
      </CardFooter>
    </Card>
  );
}
