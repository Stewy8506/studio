import { getSensors, getSensorTimeSeriesData } from '@/lib/data';
import DashboardClient from '@/components/dashboard/dashboard-client';
import { Sidebar } from '@/components/dashboard/sidebar';

export default async function Home() {
  const initialSensors = getSensors();
  const initialSensorData = new Map(
    initialSensors.map(sensor => [
      sensor.id,
      getSensorTimeSeriesData(sensor.id, 20),
    ])
  );

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      <Sidebar />
      <DashboardClient
        initialSensors={initialSensors}
        initialSensorData={initialSensorData}
      />
    </div>
  );
}
