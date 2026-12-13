import { Model } from 'mongoose';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';

import {
  Activities,
  ActivitiesDocument,
} from '../activities/schema/activities.schema';
import { GetEntitiesRequestDto, GetEntitiesResponseDto } from './dto/';
import { Entities, EntitiesDocument } from './schema/entities.schema';

@Injectable()
export class EntitiesService {
  constructor(
    @InjectModel(Entities.name)
    private readonly entityModel: Model<EntitiesDocument>,
    @InjectModel(Activities.name)
    private readonly activityModel: Model<ActivitiesDocument>,
  ) {}

  async findEntities(
    query: GetEntitiesRequestDto,
  ): Promise<GetEntitiesResponseDto[]> {
    const filter: Record<string, unknown> = {};
    const { search, segment } = query;

    if (segment) {
      filter.segment = segment;
    }
    if (search && search.trim().length > 0) {
      filter.name = {
        $regex: this.escapeRegex(search.trim()),
        $options: 'i',
      };
    }

    const masterRows = await this.entityModel
      .find(filter)
      .sort({ name: 1, type: 1 })
      .lean();

    if (masterRows.length > 0) {
      return this.deduplicate(
        masterRows.map((row) => ({
          id: row.code,
          name: row.name,
          type: row.type,
          segment: row.segment,
          region: row.region,
          source: 'MASTER',
        })),
      );
    }

    const historyRows = await this.activityModel
      .find(filter)
      .sort({ visitDate: -1 })
      .lean();

    return this.deduplicate(
      historyRows.map((row) => ({
        id: row.entityId,
        name: row.entityName,
        type: row.entityType,
        segment: row.segment,
        region: row.region,
        source: 'HISTORY_FALLBACK',
      })),
    );
  }

  private deduplicate(
    items: GetEntitiesResponseDto[],
  ): GetEntitiesResponseDto[] {
    const map = new Map<string, GetEntitiesResponseDto>();
    for (const item of items) {
      const key = `${item.name.trim().toLowerCase()}|${item.type.trim().toLowerCase()}`;
      if (!map.has(key)) {
        map.set(key, item);
      }
    }
    return Array.from(map.values());
  }

  private escapeRegex(input: string): string {
    return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
