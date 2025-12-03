import ProtectedRoute from '@/components/protected-route';
import DashboardSidebar from '@/components/dashboard-sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-white dark:bg-[#1e1e1e]">
        <DashboardSidebar />
        <main className="flex-1 md:ml-[260px] pt-14 md:pt-0 overflow-auto">
            {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}

