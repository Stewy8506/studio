import { getSensors } from '@/lib/data';
import DashboardClient from '@/components/dashboard/dashboard-client';
import { Sidebar } from '@/components/dashboard/sidebar';

export default function Home() {
  const initialSensors = getSensors();
  
  return (
    <div className="flex min-h-screen w-full bg-background tech-gradient">
      <Sidebar />
      <DashboardClient
        initialSensors={initialSensors}
      />
    </div>
  );
}
