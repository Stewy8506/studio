import { getSensors, getSensorTimeSeriesData } from '@/lib/data';
import DashboardClient from '@/components/dashboard/dashboard-client';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';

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
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14 flex-1">
        <Header />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <DashboardClient
            initialSensors={initialSensors}
            initialSensorData={initialSensorData}
          />
        </main>
      </div>
    </div>
  );
}
