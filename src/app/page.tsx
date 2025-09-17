import { getSensors } from '@/lib/data';
import DashboardClient from '@/components/dashboard/dashboard-client';
import { Sidebar } from '@/components/dashboard/sidebar';

export default async function Home() {
  const initialSensors = getSensors();
  
  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      <Sidebar />
      <DashboardClient
        initialSensors={initialSensors}
      />
    </div>
  );
}
