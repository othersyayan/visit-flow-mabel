import { ApiProperty } from '@nestjs/swagger';
import type { SegmentType } from 'src/modules/entities/schema/entities.schema';

import type { ActivitiesStatus } from '../schema/activities.schema';

export class ActivityItemResponseDto {
  @ApiProperty({ example: '6650a1b2c3d4e5f6a7b8c9d1' })
  id: string;

  @ApiProperty({ example: 'ent-001' })
  entityId: string;

  @ApiProperty({ example: 'Kantor Layanan Melati' })
  entityName: string;

  @ApiProperty({ example: 'Instansi' })
  entityType: string;

  @ApiProperty({ example: 'Bandung' })
  region: string;

  @ApiProperty({ enum: ['B2G', 'B2B'], example: 'B2G' })
  segment: SegmentType;

  @ApiProperty({ example: '2026-03-15' })
  visitDate: string;

  @ApiProperty({ enum: ['NOT_VISITED', 'VISITED'], example: 'VISITED' })
  status: ActivitiesStatus;

  @ApiProperty({ example: 'Raka Pratama' })
  salesName: string;
}

export class ActivitySummaryResponseDto {
  @ApiProperty({ example: 3 })
  total: number;

  @ApiProperty({ example: 1 })
  visited: number;

  @ApiProperty({ example: 2 })
  notVisited: number;
}

export class PaginationResponseDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 5 })
  limit: number;

  @ApiProperty({ example: 10 })
  totalItems: number;

  @ApiProperty({ example: 10 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNextPage: boolean;

  @ApiProperty({ example: false })
  hasPrevPage: boolean;
}

export class GetActivitiesResponseDto {
  @ApiProperty({ type: [ActivityItemResponseDto] })
  items: ActivityItemResponseDto[];

  @ApiProperty({ type: ActivitySummaryResponseDto })
  summary: ActivitySummaryResponseDto;

  @ApiProperty({ type: PaginationResponseDto })
  pagination: PaginationResponseDto;
}
