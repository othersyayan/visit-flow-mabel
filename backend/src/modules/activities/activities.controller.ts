import {
  Body,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Controller,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { ActivitiesService } from './activities.service';

import {
  GetActivitiesRequestDto,
  CreateActivityRequestDto,
  UpdateActivityStatusRequestDto,
  GetActivitiesResponseDto,
  ActivityItemResponseDto,
} from './dto';

import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Activities')
@ApiBearerAuth('access-token')
@Controller({ path: 'activities', version: '1' })
@UseGuards(JwtAuthGuard)
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  @ApiOperation({
    summary: 'Ambil daftar rencana & catatan kunjungan beserta ringkasan',
    description:
      'Mendukung filter gabungan berdasarkan segment, status, rentang tanggal inklusif (from-to), dan pencarian nama entitas.',
  })
  @ApiOkResponse({
    description: 'Success',
    type: GetActivitiesResponseDto,
  })
  @HttpCode(HttpStatus.OK)
  @ApiResponse({
    status: 200,
    description: 'Daftar aktivitas dan ringkasan berhasil diambil',
  })
  @ApiResponse({ status: 400, description: 'Parameter filter tidak valid' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(
    @Query() query: GetActivitiesRequestDto,
  ): Promise<GetActivitiesResponseDto> {
    return this.activitiesService.findAll(query);
  }

  @Post()
  @ApiCreatedResponse({
    description: 'Success',
    type: ActivityItemResponseDto,
  })
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tambah rencana kunjungan baru' })
  @ApiResponse({
    status: 201,
    description: 'Rencana kunjungan berhasil dibuat',
  })
  @ApiResponse({
    status: 400,
    description: 'Input tidak valid atau entitas tidak ditemukan',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() dto: CreateActivityRequestDto,
  ): Promise<ActivityItemResponseDto> {
    return this.activitiesService.create(dto);
  }

  @Patch(':id')
  @ApiOkResponse({
    description: 'Success',
    type: ActivityItemResponseDto,
  })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Perbarui status kunjungan (VISITED / NOT_VISITED)',
  })
  @ApiParam({ name: 'id', description: 'Id aktivitas' })
  @ApiResponse({
    status: 200,
    description: 'Status kunjungan berhasil diperbarui',
  })
  @ApiResponse({
    status: 400,
    description: 'Format ID atau payload status tidak valid',
  })
  @ApiResponse({
    status: 404,
    description: 'Aktivitas kunjungan tidak ditemukan',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateActivityStatusRequestDto,
  ): Promise<ActivityItemResponseDto> {
    return this.activitiesService.update(id, dto);
  }
}
