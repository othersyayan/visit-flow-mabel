import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';

import type { SegmentType } from '../schema/entities.schema';

export class GetEntitiesRequestDto {
  @ApiPropertyOptional({
    enum: ['B2G', 'B2B'],
    example: 'B2G',
    description: 'Filter entitas berdasarkan segmen (B2G atau B2B)',
  })
  @IsOptional()
  @IsIn(['B2G', 'B2B'], { message: 'Segment harus B2G atau B2B' })
  segment?: SegmentType;

  @ApiPropertyOptional({
    example: 'melati',
    description: 'Pencarian nama entitas (case-insensitive)',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
