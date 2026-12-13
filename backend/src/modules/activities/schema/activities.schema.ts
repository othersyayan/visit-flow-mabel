import { HydratedDocument } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import type { SegmentType } from 'src/modules/entities/schema/entities.schema';

export type ActivitiesDocument = HydratedDocument<Activities>;
export type ActivitiesStatus = 'NOT_VISITED' | 'VISITED';

@Schema({ timestamps: true })
export class Activities {
  @Prop({ type: String, required: true, trim: true, index: true })
  entityId: string;

  @Prop({ type: String, required: true, trim: true, index: true })
  entityName: string;

  @Prop({ type: String, required: true, trim: true })
  entityType: string;

  @Prop({ type: String, required: true, trim: true })
  region: string;

  @Prop({ type: String, required: true, enum: ['B2G', 'B2B'], index: true })
  segment: SegmentType;

  @Prop({
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/,
    index: true,
  })
  visitDate: string;

  @Prop({
    type: String,
    required: true,
    enum: ['NOT_VISITED', 'VISITED'],
    default: 'NOT_VISITED',
    index: true,
  })
  status: ActivitiesStatus;

  @Prop({ type: String, required: true, trim: true })
  salesName: string;
}

export const ActivitiesSchema = SchemaFactory.createForClass(Activities);
