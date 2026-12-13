'use client';

import { useAuth } from '@/hooks/use-auth';

import { LoginCard } from '@/components/auth/login-card';
import { Button } from '@/components/ui/button';

export default function VisitFlowPage() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
        <LoginCard />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Visit Flow</h1>
          <p className="text-sm text-muted-foreground">
            Perencanaan &amp; pencatatan kunjungan lapangan sales B2G / B2B
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {user?.name ?? user?.email}
          </span>
          <Button variant="outline" size="sm" onClick={logout}>
            Keluar
          </Button>
        </div>
      </header>
    </main>
  );
}
