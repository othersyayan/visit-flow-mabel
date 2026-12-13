import { ApiProperty } from '@nestjs/swagger';

import type { SegmentType } from '../schema/entities.schema';

export type EntitySourceType = 'MASTER' | 'HISTORY_FALLBACK';

export class GetEntitiesResponseDto {
  @ApiProperty({ example: 'ent-001' })
  id: string;

  @ApiProperty({ example: 'Kantor Layanan Melati' })
  name: string;

  @ApiProperty({ example: 'Instansi' })
  type: string;

  @ApiProperty({ enum: ['B2G', 'B2B'], example: 'B2G' })
  segment: SegmentType;

  @ApiProperty({ example: 'Bandung' })
  region: string;

  @ApiProperty({ enum: ['MASTER', 'HISTORY_FALLBACK'], example: 'MASTER' })
  source: EntitySourceType;
}
