'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableRow,
  TableBody,
  TableHead,
  TableCell,
  TableHeader,
} from '@/components/ui/table';

import { useUpdateActivityStatus } from '@/hooks/use-activities';

import { ActivityItem, ActivityStatus } from '@/types';

interface ActivitiesTableProps {
  items: ActivityItem[];
  isLoading?: boolean;
}

export function ActivitiesTable({ items, isLoading }: ActivitiesTableProps) {
  const updateStatusMutation = useUpdateActivityStatus();

  const handleToggleStatus = (item: ActivityItem) => {
    const nextStatus: ActivityStatus =
      item.status === 'VISITED' ? 'NOT_VISITED' : 'VISITED';
    updateStatusMutation.mutate({ id: item.id, status: nextStatus });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Memuat daftar kunjungan...
        </CardContent>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          Tidak ada data kunjungan yang cocok dengan filter saat ini.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-2">
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tanggal</TableHead>
              <TableHead>Entitas</TableHead>
              <TableHead>Segmen</TableHead>
              <TableHead>Wilayah</TableHead>
              <TableHead>Sales</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="whitespace-nowrap font-mono text-xs">
                  {item.visitDate}
                </TableCell>
                <TableCell>
                  <div className="font-medium">{item.entityName}</div>
                  <div className="text-xs text-muted-foreground">
                    {item.entityType}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{item.segment}</Badge>
                </TableCell>
                <TableCell>{item.region}</TableCell>
                <TableCell>{item.salesName}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      item.status === 'VISITED' ? 'default' : 'secondary'
                    }
                  >
                    {item.status === 'VISITED'
                      ? 'Sudah Dikunjungi'
                      : 'Belum Dikunjungi'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    className={` ${item.status === 'VISITED' ? 'text-red-500 hover:text-red-500/80' : 'text-green-500 hover:text-green-500/80'}`}
                    disabled={updateStatusMutation.isPending}
                    onClick={() => handleToggleStatus(item)}
                  >
                    Tandai {item.status === 'VISITED' ? 'Belum' : 'Sudah'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
