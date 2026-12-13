import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  Matches,
  IsString,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';

import type { ActivitiesStatus } from '../schema/activities.schema';
import type { SegmentType } from '../../entities/schema/entities.schema';

export class CreateActivityRequestDto {
  @ApiProperty({
    example: 'ent-001',
    description: 'Kode/ID entitas yang dipilih',
  })
  @IsString()
  @IsNotEmpty({ message: 'Entitas (entityId) wajib dipilih' })
  entityId: string;

  @ApiProperty({ enum: ['B2G', 'B2B'], example: 'B2G' })
  @IsIn(['B2G', 'B2B'], { message: 'Segmen wajib dipilih (B2G atau B2B)' })
  segment: SegmentType;

  @ApiProperty({
    example: '2026-03-15',
    description: 'Tanggal kunjungan (YYYY-MM-DD)',
  })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Tanggal kunjungan wajib diisi (format YYYY-MM-DD)',
  })
  visitDate: string;

  @ApiProperty({
    example: 'Raka Pratama',
    description: 'Nama sales yang bertugas',
  })
  @IsString()
  @IsNotEmpty({ message: 'Nama sales wajib diisi' })
  salesName: string;

  @ApiPropertyOptional({
    enum: ['NOT_VISITED', 'VISITED'],
    default: 'NOT_VISITED',
    description: 'Status awal kunjungan (default: NOT_VISITED)',
  })
  @IsOptional()
  @IsIn(['NOT_VISITED', 'VISITED'], { message: 'Status tidak valid' })
  status?: ActivitiesStatus;
}
