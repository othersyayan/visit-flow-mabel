'use client';

import { useState } from 'react';

import { useAuth } from '@/hooks/use-auth';
import { useActivities } from '@/hooks/use-activities';

import { Button } from '@/components/ui/button';
import { LoginCard } from '@/components/auth/login-card';

import {
  SummaryCards,
  ActivitiesTable,
  ActivityFiltersBar,
  ActivitiesPagination,
  CreateActivityDialog,
} from '@/components/dashboard';

import { RefreshCw } from 'lucide-react';

import type { ActivityFilters, PaginationMeta } from '@/types';

const INITIAL_FILTERS: ActivityFilters = {
  segment: '',
  status: '',
  from: '',
  to: '',
  search: '',
  page: 1,
  limit: 5,
};

const INITIAL_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 5,
  totalItems: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export default function VisitFlowPage() {
  const { user, isAuthenticated, logout, hydrated } = useAuth();
  const [filters, setFilters] = useState<ActivityFilters>(INITIAL_FILTERS);

  const { data, isLoading, error, refetch, isRefetching } = useActivities(
    filters,
    isAuthenticated,
  );

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-6xl p-6 text-sm text-muted-foreground">
        Memuat aplikasi...
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/20 p-4">
        <LoginCard />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full md:max-w-5xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Visit Flow</h1>
          <p className="text-sm text-muted-foreground">
            Perencanaan &amp; pencatatan kunjungan lapangan sales B2G / B2B
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            {user?.name ?? user?.email}
          </span>
          <Button variant="outline" size="sm" onClick={logout}>
            Keluar
          </Button>
        </div>
      </header>

      <div className="flex flex-row items-center gap-3 justify-end-safe">
        <CreateActivityDialog defaultSalesName={user?.name} />
        <Button variant="ghost" size="icon-lg" onClick={() => refetch()}>
          <RefreshCw />
        </Button>
      </div>

      <SummaryCards
        summary={data?.summary ?? { total: 0, visited: 0, notVisited: 0 }}
        isLoading={isLoading || isRefetching}
      />

      <ActivityFiltersBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error instanceof Error
            ? error.message
            : 'Gagal memuat data aktivitas.'}
        </div>
      )}

      <ActivitiesTable
        items={data?.items ?? []}
        isLoading={isLoading || isRefetching}
      />

      <ActivitiesPagination
        pagination={data?.pagination ?? INITIAL_PAGINATION}
        onPageChange={(num) => setFilters((prev) => ({ ...prev, page: num }))}
        onLimitChange={(num) =>
          setFilters((prev) => ({ ...prev, limit: num, page: 1 }))
        }
      />
    </main>
  );
}
