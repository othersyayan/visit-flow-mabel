import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { EntitiesService } from './entities.service';
import { EntitiesController } from './entities.controller';
import { Entities, EntitiesSchema } from '../entities/schema/entities.schema';
import {
  Activities,
  ActivitiesSchema,
} from '../activities/schema/activities.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Entities.name, schema: EntitiesSchema },
      { name: Activities.name, schema: ActivitiesSchema },
    ]),
  ],
  controllers: [EntitiesController],
  providers: [EntitiesService],
  exports: [EntitiesService],
})
export class EntitiesModule {}
