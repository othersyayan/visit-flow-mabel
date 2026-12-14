'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '@/components/ui/select';

import { ActivityFilters, ActivityStatus, SegmentType } from '@/types';

interface ActivityFiltersBarProps {
  filters: ActivityFilters;
  onChange: (next: ActivityFilters) => void;
  onReset: () => void;
}

export function ActivityFiltersBar({
  filters,
  onChange,
  onReset,
}: ActivityFiltersBarProps) {
  return (
    <Card>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="filter-search">Cari Entitas</Label>
            <Input
              id="filter-search"
              placeholder="Contoh: Melati"
              value={filters.search ?? ''}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="filter-segment">Segmen</Label>
            <Select
              value={filters.segment || 'ALL'}
              onValueChange={(val) =>
                onChange({
                  ...filters,
                  segment: val === 'ALL' ? '' : (val as SegmentType),
                })
              }
            >
              <SelectTrigger id="filter-segment" className="w-full">
                <SelectValue placeholder="Semua Segmen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Semua Segmen</SelectItem>
                <SelectItem value="B2G">B2G</SelectItem>
                <SelectItem value="B2B">B2B</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="filter-status">Status</Label>
            <Select
              value={filters.status || 'ALL'}
              onValueChange={(val) =>
                onChange({
                  ...filters,
                  status: val === 'ALL' ? '' : (val as ActivityStatus),
                })
              }
            >
              <SelectTrigger id="filter-status" className="w-full">
                <SelectValue placeholder="Semua Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Semua Status</SelectItem>
                <SelectItem value="VISITED">Sudah Dikunjungi</SelectItem>
                <SelectItem value="NOT_VISITED">Belum Dikunjungi</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="filter-from">Dari Tanggal</Label>
            <Input
              id="filter-from"
              type="date"
              value={filters.from ?? ''}
              onChange={(e) => onChange({ ...filters, from: e.target.value })}
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="w-full space-y-2">
              <Label htmlFor="filter-to">Sampai Tanggal</Label>
              <Input
                id="filter-to"
                type="date"
                value={filters.to ?? ''}
                onChange={(e) => onChange({ ...filters, to: e.target.value })}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={onReset}
              className="shrink-0"
            >
              Reset
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
