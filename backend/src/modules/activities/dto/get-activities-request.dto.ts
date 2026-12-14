import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

import type { ActivitiesStatus } from '../schema/activities.schema';
import type { SegmentType } from '../../entities/schema/entities.schema';
import { Type } from 'class-transformer';

export class GetActivitiesRequestDto {
  @ApiPropertyOptional({ enum: ['B2G', 'B2B'], example: 'B2G' })
  @IsOptional()
  @IsIn(['B2G', 'B2B'], { message: 'Segment harus B2G atau B2B' })
  segment?: SegmentType;

  @ApiPropertyOptional({ enum: ['NOT_VISITED', 'VISITED'], example: 'VISITED' })
  @IsOptional()
  @IsIn(['NOT_VISITED', 'VISITED'], {
    message: 'Status harus NOT_VISITED atau VISITED',
  })
  status?: ActivitiesStatus;

  @ApiPropertyOptional({
    example: '2026-03-01',
    description: 'Tanggal mulai inklusif (format YYYY-MM-DD)',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format tanggal "from" harus YYYY-MM-DD',
  })
  from?: string;

  @ApiPropertyOptional({
    example: '2026-03-31',
    description: 'Tanggal akhir inklusif (format YYYY-MM-DD)',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Format tanggal "to" harus YYYY-MM-DD',
  })
  to?: string;

  @ApiPropertyOptional({
    example: 'melati',
    description: 'Pencarian berdasarkan nama entitas',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 5,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 5;
}
