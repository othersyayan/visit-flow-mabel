import { IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import type { ActivitiesStatus } from '../schema/activities.schema';

export class UpdateActivityStatusRequestDto {
  @ApiProperty({ enum: ['NOT_VISITED', 'VISITED'], example: 'VISITED' })
  @IsIn(['NOT_VISITED', 'VISITED'], {
    message: 'Status hanya boleh bernilai NOT_VISITED atau VISITED',
  })
  status: ActivitiesStatus;
}
