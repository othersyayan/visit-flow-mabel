import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { Entities, EntitiesDocument } from '../entities/schema/entities.schema';

import {
  GetActivitiesRequestDto,
  ActivityItemResponseDto,
  GetActivitiesResponseDto,
  CreateActivityRequestDto,
  UpdateActivityStatusRequestDto,
} from './dto';
import { Activities, ActivitiesDocument } from './schema/activities.schema';

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectModel(Activities.name)
    private readonly activityModel: Model<ActivitiesDocument>,
    @InjectModel(Entities.name)
    private readonly entityModel: Model<EntitiesDocument>,
  ) {}

  async findAll(
    query: GetActivitiesRequestDto,
  ): Promise<GetActivitiesResponseDto> {
    const { from, to, segment, status, search } = query;
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 5));
    const skip = (page - 1) * limit;

    if (from && to && from > to) {
      throw new BadRequestException(
        'Tanggal mulai ("from") tidak boleh lebih besar dari tanggal akhir ("to").',
      );
    }

    const filter: Record<string, unknown> = {};

    if (segment) {
      filter.segment = segment;
    }

    if (status) {
      filter.status = status;
    }

    if (from || to) {
      const dateCondition: Record<string, string> = {};
      if (from) dateCondition.$gte = from;
      if (to) dateCondition.$lte = to;
      filter.visitDate = dateCondition;
    }

    if (search && search.trim().length > 0) {
      filter.entityName = {
        $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        $options: 'i',
      };
    }

    const items = await this.activityModel
      .find(filter)
      .sort({ visitDate: 1, createdAt: -1 })
      .lean();

    const summary = {
      total: items.length,
      visited: items.filter((row) => row.status === 'VISITED').length,
      notVisited: items.filter((row) => row.status === 'NOT_VISITED').length,
    };

    const paginatedRows = items.slice(skip, skip + limit);
    const totalItems = items.length;
    const totalPages = totalItems === 0 ? 1 : Math.ceil(totalItems / limit);

    return {
      items: paginatedRows.map((row) => ({ ...row, id: String(row._id) })),
      summary,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async create(
    dto: CreateActivityRequestDto,
  ): Promise<ActivityItemResponseDto> {
    const { entityId } = dto;
    const masterEntity = await this.entityModel
      .findOne({ code: entityId })
      .lean();
    let entitySnapshot: { name: string; type: string; region: string } | null =
      masterEntity
        ? {
            name: masterEntity.name,
            type: masterEntity.type,
            region: masterEntity.region,
          }
        : null;

    if (!entitySnapshot) {
      const historicalActivity = await this.activityModel
        .findOne({ entityId })
        .lean();
      if (historicalActivity) {
        entitySnapshot = {
          name: historicalActivity.entityName,
          type: historicalActivity.entityType,
          region: historicalActivity.region,
        };
      }
    }

    if (!entitySnapshot) {
      throw new BadRequestException(
        `Entitas dengan id "${entityId}" tidak ditemukan.`,
      );
    }

    const created = await this.activityModel.create({
      entityId: dto.entityId,
      entityName: entitySnapshot.name,
      entityType: entitySnapshot.type,
      region: entitySnapshot.region,
      segment: dto.segment,
      visitDate: dto.visitDate,
      status: dto.status ?? 'NOT_VISITED',
      salesName: dto.salesName.trim(),
    });

    return {
      id: String(created._id),
      entityId: created.entityId,
      entityName: created.entityName,
      entityType: created.entityType,
      region: created.region,
      segment: created.segment,
      visitDate: created.visitDate,
      salesName: created.salesName,
      status: created.status ?? 'NOT_VISITED',
    };
  }

  async update(
    id: string,
    dto: UpdateActivityStatusRequestDto,
  ): Promise<ActivityItemResponseDto> {
    const { status } = dto;

    if (!isValidObjectId(id)) {
      throw new BadRequestException('Format ID aktivitas tidak valid.');
    }

    const updated = await this.activityModel
      .findByIdAndUpdate(id, { $set: { status } }, { new: true })
      .lean();

    if (!updated) {
      throw new NotFoundException('Aktivitas kunjungan tidak ditemukan.');
    }

    return {
      ...updated,
      id: String(updated._id),
    };
  }
}
