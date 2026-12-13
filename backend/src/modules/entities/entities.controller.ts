import {
  Get,
  Query,
  HttpCode,
  UseGuards,
  Controller,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiResponse,
  ApiOperation,
  ApiBearerAuth,
  ApiOkResponse,
} from '@nestjs/swagger';

import { EntitiesService } from './entities.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { GetEntitiesRequestDto, GetEntitiesResponseDto } from './dto';

@ApiTags('Entities')
@ApiBearerAuth('access-token')
@Controller({ path: 'entities', version: '1' })
@UseGuards(JwtAuthGuard)
export class EntitiesController {
  constructor(private readonly entitiesService: EntitiesService) {}

  @Get()
  @ApiOperation({
    summary: 'Ambil daftar pilihan entitas',
    description:
      'Mengambil entitas dari master data. Jika tidak ada hasil yang relevan, fallback ke riwayat kunjungan tanpa duplikasi.',
  })
  @ApiOkResponse({
    description: 'Success',
    type: GetEntitiesResponseDto,
  })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({ status: 200, description: 'Daftar entitas berhasil diambil' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Token tidak valid' })
  async findAll(
    @Query() query: GetEntitiesRequestDto,
  ): Promise<GetEntitiesResponseDto[]> {
    return this.entitiesService.findEntities(query);
  }
}
