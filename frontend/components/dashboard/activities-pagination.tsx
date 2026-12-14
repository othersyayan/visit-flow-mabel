'use client';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '@/components/ui/select';

import { PaginationMeta } from '@/types';

interface ActivitiesPaginationProps {
  pagination: PaginationMeta;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: number) => void;
}

export function ActivitiesPagination({
  pagination,
  onPageChange,
  onLimitChange,
}: ActivitiesPaginationProps) {
  const { page, limit, totalItems, totalPages, hasNextPage, hasPrevPage } =
    pagination;
  const startItem = totalItems === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 bg-card py-1 text-sm">
      <div className="text-muted-foreground">
        Menampilkan{' '}
        <span className="font-medium text-foreground">{startItem}</span>–
        <span className="font-medium text-foreground">{endItem}</span> dari{' '}
        <span className="font-medium text-foreground">{totalItems}</span> data
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Baris / hal:</span>
          <Select
            value={String(limit)}
            onValueChange={(value) => onLimitChange?.(Number(value))}
          >
            <SelectTrigger className="h-8 w-19">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!hasPrevPage}
            onClick={() => onPageChange(page - 1)}
          >
            Sebelumnya
          </Button>
          <span className="min-w-22 text-center font-medium">
            Hal {page} / {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!hasNextPage}
            onClick={() => onPageChange(page + 1)}
          >
            Berikutnya
          </Button>
        </div>
      </div>
    </div>
  );
}
