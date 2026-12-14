'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import type { ActivitySummary } from '@/types';

interface SummaryCardsProps {
  summary: ActivitySummary;
  isLoading?: boolean;
}

export const SummaryCards = ({ summary, isLoading }: SummaryCardsProps) => {
  const cards = [
    { label: 'Total Kunjungan', value: summary.total, tone: 'text-slate-900' },
    {
      label: 'Sudah Dikunjungi',
      value: summary.visited,
      tone: 'text-emerald-700',
    },
    {
      label: 'Belum Dikunjungi',
      value: summary.notVisited,
      tone: 'text-amber-700',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-3xl font-bold tabular-nums ${card.tone}`}>
              {isLoading ? '—' : card.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
