import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EntitiesDocument = HydratedDocument<Entities>;
export type SegmentType = 'B2G' | 'B2B';

@Schema({ timestamps: true })
export class Entities {
  @Prop({ required: true, unique: true, trim: true })
  code: string;

  @Prop({ required: true, trim: true, index: true })
  name: string;

  @Prop({ required: true, trim: true })
  type: string;

  @Prop({ required: true, enum: ['B2G', 'B2B'], index: true })
  segment: SegmentType;

  @Prop({ required: true, trim: true })
  region: string;
}

export const EntitiesSchema = SchemaFactory.createForClass(Entities);
