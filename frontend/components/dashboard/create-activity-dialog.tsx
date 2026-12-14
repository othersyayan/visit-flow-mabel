'use client';

import { FormEvent, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogTitle,
  DialogHeader,
  DialogFooter,
  DialogTrigger,
  DialogContent,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '@/components/ui/select';

import { useEntities } from '@/hooks/use-entities';
import { useCreateActivity } from '@/hooks/use-activities';

import type { SegmentType } from '@/types';

interface CreateActivityDialogProps {
  defaultSalesName?: string;
}

export const CreateActivityDialog = ({
  defaultSalesName,
}: CreateActivityDialogProps) => {
  const [open, setOpen] = useState(false);
  const [entityId, setEntityId] = useState('');
  const [salesName, setSalesName] = useState(defaultSalesName ?? '');

  const [visitDate, setVisitDate] = useState('2026-03-15');
  const [segment, setSegment] = useState<SegmentType>('B2G');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: entities = [], isLoading: isLoadingEntities } = useEntities(
    { segment },
    open,
  );
  const createMutation = useCreateActivity();

  const resetForm = () => {
    setSegment('B2G');
    setEntityId('');
    setErrorMsg(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      resetForm();
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!entityId) {
      setErrorMsg('Silakan pilih entitas tujuan terlebih dahulu.');
      return;
    }

    if (!salesName.trim()) {
      setErrorMsg('Nama sales wajib diisi.');
      return;
    }

    try {
      await createMutation.mutateAsync({
        entityId,
        segment,
        visitDate,
        salesName: salesName.trim(),
      });
      handleOpenChange(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan rencana kunjungan.',
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>+ Tambah Rencana Kunjungan</Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tambah Rencana Kunjungan</DialogTitle>
          <DialogDescription>
            Pilih segmen dan entitas tujuan. Status awal kunjungan akan tercatat
            sebagai{' '}
            <span className="font-medium text-foreground">
              Belum Dikunjungi
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dialog-segment">Segmen</Label>
              <Select
                value={segment}
                onValueChange={(value) => {
                  setSegment(value as SegmentType);
                  setEntityId('');
                }}
                disabled={createMutation.isPending}
              >
                <SelectTrigger id="dialog-segment" className="w-full">
                  <SelectValue placeholder="Pilih segmen" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="B2G">
                    B2G (Pemerintah / Instansi)
                  </SelectItem>
                  <SelectItem value="B2B">B2B (Perusahaan / Bisnis)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dialog-visit-date">Tanggal Kunjungan</Label>
              <Input
                id="dialog-visit-date"
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                required
                disabled={createMutation.isPending}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="dialog-entity-select">Entitas Tujuan</Label>
              <span className="text-xs text-muted-foreground">
                {isLoadingEntities
                  ? 'Memuat opsi...'
                  : `${entities.length} pilihan tersedia`}
              </span>
            </div>
            <Select
              value={entityId}
              onValueChange={setEntityId}
              disabled={isLoadingEntities || createMutation.isPending}
            >
              <SelectTrigger id="dialog-entity-select" className="w-full">
                <SelectValue
                  placeholder={
                    isLoadingEntities
                      ? 'Memuat daftar entitas...'
                      : 'Pilih entitas tujuan'
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {entities.map((item) => (
                  <SelectItem key={`${item.id}-${item.type}`} value={item.id}>
                    <div className="flex items-center gap-2">
                      <span>{item.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({item.type} • {item.region})
                      </span>
                      {item.source === 'HISTORY_FALLBACK' && (
                        <Badge variant="outline" className="text-[10px]">
                          Riwayat
                        </Badge>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dialog-sales-name">Nama Sales</Label>
            <Input
              id="dialog-sales-name"
              placeholder="Nama sales yang bertugas"
              value={salesName}
              onChange={(e) => setSalesName(e.target.value)}
              required
              disabled={createMutation.isPending}
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {errorMsg}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={createMutation.isPending || isLoadingEntities}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || isLoadingEntities}
            >
              {createMutation.isPending || isLoadingEntities
                ? createMutation.isPending
                  ? 'Menyimpan...'
                  : isLoadingEntities
                    ? 'Memuat data entitas...'
                    : ''
                : 'Simpan Rencana'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
