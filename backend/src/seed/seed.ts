import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';

import { AppModule } from '../app.module';

import {
  Activities,
  ActivitiesStatus,
  ActivitiesDocument,
} from 'src/modules/activities/schema/activities.schema';
import { Users, UsersDocument } from 'src/modules/auth/schema/user.schema';
import {
  Entities,
  SegmentType,
  EntitiesDocument,
} from 'src/modules/entities/schema/entities.schema';

interface SeedEntityItem {
  code: string;
  name: string;
  type: string;
  region: string;
  segment: SegmentType;
}

const REGIONS = [
  'Bandung',
  'Jakarta',
  'Bekasi',
  'Tangerang Selatan',
  'Depok',
  'Bogor',
  'Surabaya',
  'Semarang',
];

const SALES_NAMES = [
  'Raka Pratama',
  'Nadia Kusuma',
  'Dimas Aditya',
  'Salsa Maharani',
  'Bagas Wijaya',
  'Tari Lestari',
];

const B2G_PREFIXES = [
  'Dinas',
  'Kantor Layanan',
  'Badan',
  'Balai',
  'UPTD',
  'Sekretariat',
];

const B2G_TOPICS = [
  'Koperasi & UMKM',
  'Pelatihan Kerja',
  'Digitalisasi Daerah',
  'Pelayanan Publik',
  'Pengembangan Ekonomi',
  'Perizinan Terpadu',
];

const B2B_PREFIXES = ['PT', 'CV', 'Toko', 'UD'];

const B2B_CORES = [
  'Sinar Jaya',
  'Mitra Sejahtera',
  'Karya Mandiri',
  'Berkah Sentosa',
  'Maju Bersama',
  'Cahaya Abadi',
  'Nusantara Logistik',
  'Prima Solusi',
];

function buildSeedEntities(): SeedEntityItem[] {
  const list: SeedEntityItem[] = [
    {
      code: 'ent-001',
      name: 'Kantor Layanan Melati',
      type: 'Instansi',
      segment: 'B2G',
      region: 'Bandung',
    },
    {
      code: 'ent-002',
      name: 'Toko Sinar Jaya',
      type: 'Perusahaan',
      segment: 'B2B',
      region: 'Jakarta',
    },
    {
      code: 'ent-003',
      name: 'Kantor Layanan Melati',
      type: 'Perusahaan',
      segment: 'B2B',
      region: 'Bekasi',
    },
    {
      code: 'ent-004',
      name: 'Dinas Koperasi Nusantara',
      type: 'Instansi',
      segment: 'B2G',
      region: 'Bandung',
    },
  ];

  for (let i = 5; i <= 40; i++) {
    const code = `ent-${String(i).padStart(3, '0')}`;
    const region = REGIONS[i % REGIONS.length];
    const isB2G = i % 2 === 1;

    if (isB2G) {
      const prefix = B2G_PREFIXES[i % B2G_PREFIXES.length];
      const topic = B2G_TOPICS[i % B2G_TOPICS.length];
      list.push({
        code,
        name: `${prefix} ${topic} ${i}`,
        type: 'Instansi',
        segment: 'B2G',
        region,
      });
    } else {
      const prefix = B2B_PREFIXES[i % B2B_PREFIXES.length];
      const core = B2B_CORES[i % B2B_CORES.length];
      list.push({
        code,
        name: `${prefix} ${core} ${i}`,
        type: 'Perusahaan',
        segment: 'B2B',
        region,
      });
    }
  }

  return list;
}

function buildSeedActivities(masterEntities: SeedEntityItem[]) {
  const activities: Array<{
    entityId: string;
    entityName: string;
    entityType: string;
    region: string;
    segment: SegmentType;
    visitDate: string;
    status: ActivitiesStatus;
    salesName: string;
  }> = [];

  const totalActivities = 120;
  const startDate = new Date(Date.UTC(2026, 1, 1));

  for (let i = 0; i < totalActivities; i++) {
    const entity = masterEntities[i % masterEntities.length];
    const dayOffset = i % 75;
    const dateObj = new Date(
      startDate.getTime() + dayOffset * 24 * 60 * 60 * 1000,
    );
    const visitDate = dateObj.toISOString().slice(0, 10);

    const status: ActivitiesStatus = i % 3 === 0 ? 'VISITED' : 'NOT_VISITED';
    const salesName = SALES_NAMES[i % SALES_NAMES.length];

    activities.push({
      entityId: entity.code,
      entityName: entity.name,
      entityType: entity.type,
      region: entity.region,
      segment: entity.segment,
      visitDate,
      status,
      salesName,
    });
  }

  activities.push(
    {
      entityId: 'ent-hist-001',
      entityName: 'Balai Diklat Arsip Melati',
      entityType: 'Instansi',
      region: 'Bandung',
      segment: 'B2G',
      visitDate: '2026-03-10',
      status: 'VISITED',
      salesName: 'Raka Pratama',
    },
    {
      entityId: 'ent-hist-002',
      entityName: 'PT Arsip Melati Sejahtera',
      entityType: 'Perusahaan',
      region: 'Jakarta',
      segment: 'B2B',
      visitDate: '2026-03-12',
      status: 'NOT_VISITED',
      salesName: 'Nadia Kusuma',
    },
  );

  return activities;
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userModel = app.get<Model<UsersDocument>>(getModelToken(Users.name));
  const entityModel = app.get<Model<EntitiesDocument>>(
    getModelToken(Entities.name),
  );
  const activityModel = app.get<Model<ActivitiesDocument>>(
    getModelToken(Activities.name),
  );

  const demoEmail = 'sales.demo@visitflow.local';
  const existingUser = await userModel.findOne({ email: demoEmail });
  if (!existingUser) {
    const passwordHash = await bcrypt.hash('VisitFlow#2026', 10);
    await userModel.create({
      email: demoEmail,
      passwordHash,
      name: 'Raka Pratama',
      role: 'FIELD_SALES',
    });
  }

  const entities = buildSeedEntities();
  for (const item of entities) {
    await entityModel.updateOne(
      { code: item.code },
      { $setOnInsert: item },
      { upsert: true },
    );
  }

  const activities = buildSeedActivities(entities);
  const existingActivitiesCount = await activityModel.countDocuments();

  if (existingActivitiesCount === 0) {
    await activityModel.insertMany(activities);
  } else if (existingActivitiesCount < 100) {
    const needed = 100 - existingActivitiesCount;
    await activityModel.insertMany(activities.slice(0, needed));
  }

  const finalEntityCount = await entityModel.countDocuments();
  const finalActivityCount = await activityModel.countDocuments();

  console.log(
    `Seed selesai -> Entities: ${finalEntityCount} data, Activities: ${finalActivityCount} data (akun demo: ${demoEmail}).`,
  );

  await app.close();
}

bootstrap().catch((err) => {
  console.error('Gagal menjalankan seed:', err);
  process.exit(1);
});
