import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Activities, ActivitiesSchema } from './schema/activities.schema';
import { Entities, EntitiesSchema } from '../entities/schema/entities.schema';
import { ActivitiesController } from './activities.controller';
import { ActivitiesService } from './activities.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Entities.name, schema: EntitiesSchema },
      { name: Activities.name, schema: ActivitiesSchema },
    ]),
  ],
  controllers: [ActivitiesController],
  providers: [ActivitiesService],
  exports: [ActivitiesService],
})
export class ActivitiesModule {}
