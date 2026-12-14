jest.mock('@nestjs/swagger', () => {
  const noopDecorator = () => () => {};
  return {
    ApiTags: noopDecorator,
    ApiOperation: noopDecorator,
    ApiResponse: noopDecorator,
    ApiOkResponse: noopDecorator,
    ApiCreatedResponse: noopDecorator,
    ApiBearerAuth: noopDecorator,
    ApiParam: noopDecorator,
    ApiProperty: noopDecorator,
    ApiPropertyOptional: noopDecorator,
    DocumentBuilder: jest.fn(),
    SwaggerModule: { createDocument: jest.fn(), setup: jest.fn() },
  };
});

import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { PassportModule } from '@nestjs/passport';
import * as bcrypt from 'bcryptjs';
import { Types } from 'mongoose';
import request from 'supertest';
import { App } from 'supertest/types';

import { HttpExceptionFilter } from '../src/common/filters/http-execption.filter';
import { ActivitiesController } from '../src/modules/activities/activities.controller';
import { ActivitiesService } from '../src/modules/activities/activities.service';
import { Activities } from '../src/modules/activities/schema/activities.schema';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthService } from '../src/modules/auth/auth.service';
import { JwtStrategy } from '../src/modules/auth/jwt.strategy';
import { Users } from '../src/modules/auth/schema/user.schema';
import { EntitiesController } from '../src/modules/entities/entities.controller';
import { EntitiesService } from '../src/modules/entities/entities.service';
import { Entities } from '../src/modules/entities/schema/entities.schema';

interface MockActivityRecord {
  _id: string;
  entityId: string;
  entityName: string;
  entityType: string;
  region: string;
  segment: 'B2G' | 'B2B';
  visitDate: string;
  status: 'NOT_VISITED' | 'VISITED';
  salesName: string;
  createdAt: Date;
}

interface MockEntityRecord {
  _id: string;
  code: string;
  name: string;
  type: string;
  segment: 'B2G' | 'B2B';
  region: string;
}

interface MockUserRecord {
  _id: string;
  email: string;
  name: string;
  role: string;
  passwordHash: string;
}

const TEST_JWT_SECRET = 'visit-flow-e2e-jwt-secret-key';

describe('Visit Flow (e2e)', () => {
  let app: INestApplication<App>;
  let accessToken: string;
  let createdActivityId: string;

  let usersStore: MockUserRecord[];
  let entitiesStore: MockEntityRecord[];
  let activitiesStore: MockActivityRecord[];

  const matchesFilter = (
    item: Record<string, unknown>,
    filter: Record<string, unknown>,
  ): boolean => {
    return Object.entries(filter).every(([key, condition]) => {
      const value = item[key];
      if (
        condition &&
        typeof condition === 'object' &&
        !Array.isArray(condition)
      ) {
        const condObj = condition as Record<string, unknown>;
        if ('$regex' in condObj) {
          const regex = new RegExp(
            String(condObj.$regex),
            String(condObj.$options ?? ''),
          );
          return regex.test(String(value ?? ''));
        }
        if ('$gte' in condObj || '$lte' in condObj) {
          const strVal = String(value ?? '');
          if (condObj.$gte && strVal < String(condObj.$gte)) return false;
          if (condObj.$lte && strVal > String(condObj.$lte)) return false;
          return true;
        }
      }
      return value === condition;
    });
  };

  const mockUserModel = {
    findOne: jest.fn((filter: Record<string, unknown>) => ({
      lean: jest.fn().mockResolvedValue(
        usersStore.find((u) => matchesFilter({ ...u }, filter)) ?? null,
      ),
    })),
  };

  const mockEntityModel = {
    find: jest.fn((filter: Record<string, unknown> = {}) => {
      const matched = entitiesStore.filter((e) =>
        matchesFilter({ ...e }, filter),
      );
      return {
        sort: jest.fn(() => ({
          lean: jest.fn().mockResolvedValue(
            [...matched].sort((a, b) => a.name.localeCompare(b.name)),
          ),
        })),
      };
    }),
    findOne: jest.fn((filter: Record<string, unknown>) => ({
      lean: jest.fn().mockResolvedValue(
        entitiesStore.find((e) => matchesFilter({ ...e }, filter)) ?? null,
      ),
    })),
  };

  const mockActivityModel = {
    find: jest.fn((filter: Record<string, unknown> = {}) => {
      const matched = activitiesStore.filter((a) =>
        matchesFilter({ ...a }, filter),
      );
      return {
        sort: jest.fn(() => ({
          lean: jest.fn().mockResolvedValue(
            [...matched].sort((a, b) =>
              a.visitDate.localeCompare(b.visitDate),
            ),
          ),
        })),
      };
    }),
    findOne: jest.fn((filter: Record<string, unknown>) => ({
      lean: jest.fn().mockResolvedValue(
        activitiesStore.find((a) => matchesFilter({ ...a }, filter)) ?? null,
      ),
    })),
    create: jest.fn((payload: Omit<MockActivityRecord, '_id' | 'createdAt'>) => {
      const newRecord: MockActivityRecord = {
        _id: new Types.ObjectId().toHexString(),
        createdAt: new Date(),
        ...payload,
      };
      activitiesStore.push(newRecord);
      return Promise.resolve(newRecord);
    }),
    findByIdAndUpdate: jest.fn(
      (
        id: string,
        update: { $set?: Partial<MockActivityRecord> },
      ) => ({
        lean: jest.fn().mockImplementation(async () => {
          const target = activitiesStore.find((a) => a._id === id);
          if (!target) {
            return null;
          }
          Object.assign(target, update.$set ?? {});
          return { ...target };
        }),
      }),
    ),
  };

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('VisitFlow#2026', 10);

    usersStore = [
      {
        _id: new Types.ObjectId().toHexString(),
        email: 'sales.demo@visitflow.local',
        name: 'Raka Pratama',
        role: 'SALES',
        passwordHash,
      },
    ];

    entitiesStore = [
      {
        _id: new Types.ObjectId().toHexString(),
        code: 'ent-001',
        name: 'Kantor Layanan Melati',
        type: 'Instansi',
        segment: 'B2G',
        region: 'Bandung',
      },
      {
        _id: new Types.ObjectId().toHexString(),
        code: 'ent-002',
        name: 'PT Maju Bersama',
        type: 'Perusahaan',
        segment: 'B2B',
        region: 'Jakarta',
      },
    ];

    activitiesStore = [
      {
        _id: new Types.ObjectId().toHexString(),
        entityId: 'ent-002',
        entityName: 'PT Maju Bersama',
        entityType: 'Perusahaan',
        region: 'Jakarta',
        segment: 'B2B',
        visitDate: '2026-03-10',
        status: 'VISITED',
        salesName: 'Raka Pratama',
        createdAt: new Date('2026-03-01T08:00:00.000Z'),
      },
    ];

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              NODE_ENV: 'test',
              PORT: 3030,
              MONGODB_URI: 'mongodb://localhost:27017/visit-flow-test',
              JWT_SECRET: TEST_JWT_SECRET,
              JWT_EXPIRES_IN: '1d',
              CORS_ORIGIN: 'http://localhost:3000',
            }),
          ],
        }),
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({
          secret: TEST_JWT_SECRET,
          signOptions: { expiresIn: '1d' },
        }),
      ],
      controllers: [AuthController, EntitiesController, ActivitiesController],
      providers: [
        AuthService,
        JwtStrategy,
        EntitiesService,
        ActivitiesService,
        { provide: getModelToken(Users.name), useValue: mockUserModel },
        { provide: getModelToken(Entities.name), useValue: mockEntityModel },
        {
          provide: getModelToken(Activities.name),
          useValue: mockActivityModel,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new HttpExceptionFilter());
    app.enableVersioning({ type: VersioningType.URI });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Auth & ValidationPipe & HttpExceptionFilter', () => {
    it('POST /v1/auth/login -> 400 saat payload tidak valid atau ada field non-whitelisted', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({
          email: 'bukan-email',
          password: '',
          extraField: 'tidak-diizinkan',
        })
        .expect(400);

      expect(res.body).toMatchObject({
        statusCode: 400,
        path: '/v1/auth/login',
      });
      expect(typeof res.body.message).toBe('string');
      expect(res.body.timestamp).toBeDefined();
    });

    it('POST /v1/auth/login -> 401 saat password salah', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({
          email: 'sales.demo@visitflow.local',
          password: 'PasswordSalah123',
        })
        .expect(401);

      expect(res.body).toMatchObject({
        statusCode: 401,
        message: 'Password salah!',
        path: '/v1/auth/login',
      });
    });

    it('POST /v1/auth/login -> 200 saat kredensial valid dan mengembalikan accessToken', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/auth/login')
        .send({
          email: 'sales.demo@visitflow.local',
          password: 'VisitFlow#2026',
        })
        .expect(200);

      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        email: 'sales.demo@visitflow.local',
        name: 'Raka Pratama',
        role: 'SALES',
      });

      accessToken = res.body.accessToken;
    });
  });

  describe('JwtAuthGuard Protection (401)', () => {
    it('GET /v1/entities -> 401 tanpa header Authorization', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/entities')
        .expect(401);

      expect(res.body).toMatchObject({
        statusCode: 401,
        path: '/v1/entities',
      });
    });

    it('GET /v1/activities -> 401 dengan JWT token tidak valid', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/activities')
        .set('Authorization', 'Bearer token-palsu-tidak-valid')
        .expect(401);

      expect(res.body).toMatchObject({
        statusCode: 401,
        path: '/v1/activities',
      });
    });
  });

  describe('Entities Flow (200, 400)', () => {
    it('GET /v1/entities -> 400 saat query segment tidak valid (ValidationPipe)', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/entities?segment=INVALID')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(res.body).toMatchObject({
        statusCode: 400,
        path: '/v1/entities?segment=INVALID',
      });
    });

    it('GET /v1/entities -> 200 mengembalikan daftar entitas terfilter', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/entities?segment=B2G&search=melati')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);
      expect(res.body[0]).toMatchObject({
        id: 'ent-001',
        name: 'Kantor Layanan Melati',
        type: 'Instansi',
        segment: 'B2G',
        region: 'Bandung',
        source: 'MASTER',
      });
    });
  });

  describe('Activities Flow (201, 200, 400, 404)', () => {
    it('POST /v1/activities -> 400 saat DTO tidak valid (ValidationPipe)', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/activities')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          entityId: 'ent-001',
          segment: 'B2G',
          visitDate: '15-03-2026', // format salah, harus YYYY-MM-DD
          salesName: '',
        })
        .expect(400);

      expect(res.body).toMatchObject({
        statusCode: 400,
        path: '/v1/activities',
      });
    });

    it('POST /v1/activities -> 400 saat entitas tidak ditemukan', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/activities')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          entityId: 'ent-999',
          segment: 'B2G',
          visitDate: '2026-03-15',
          salesName: 'Raka Pratama',
        })
        .expect(400);

      expect(res.body).toMatchObject({
        statusCode: 400,
        message: 'Entitas dengan id "ent-999" tidak ditemukan.',
        path: '/v1/activities',
      });
    });

    it('POST /v1/activities -> 201 membuat rencana kunjungan baru dengan status default NOT_VISITED', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/activities')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          entityId: 'ent-001',
          segment: 'B2G',
          visitDate: '2026-03-15',
          salesName: 'Raka Pratama',
        })
        .expect(201);

      expect(res.body).toMatchObject({
        entityId: 'ent-001',
        entityName: 'Kantor Layanan Melati',
        entityType: 'Instansi',
        region: 'Bandung',
        segment: 'B2G',
        visitDate: '2026-03-15',
        salesName: 'Raka Pratama',
        status: 'NOT_VISITED',
      });
      expect(res.body.id).toEqual(expect.any(String));

      createdActivityId = res.body.id;
    });

    it('GET /v1/activities -> 400 saat rentang tanggal from > to', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/activities?from=2026-03-20&to=2026-03-10')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(res.body).toMatchObject({
        statusCode: 400,
        message:
          'Tanggal mulai ("from") tidak boleh lebih besar dari tanggal akhir ("to").',
      });
    });

    it('GET /v1/activities -> 200 mengembalikan daftar aktivitas, summary, dan pagination', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/activities?from=2026-03-01&to=2026-03-31&page=1&limit=10')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.summary).toEqual({
        total: 2,
        visited: 1,
        notVisited: 1,
      });
      expect(res.body.pagination).toMatchObject({
        page: 1,
        limit: 10,
        totalItems: 2,
        totalPages: 1,
        hasNextPage: false,
        hasPrevPage: false,
      });
      expect(res.body.items).toHaveLength(2);
    });

    it('PATCH /v1/activities/:id -> 400 saat format ID tidak valid', async () => {
      const res = await request(app.getHttpServer())
        .patch('/v1/activities/id-tidak-valid')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ status: 'VISITED' })
        .expect(400);

      expect(res.body).toMatchObject({
        statusCode: 400,
        message: 'Format ID aktivitas tidak valid.',
        path: '/v1/activities/id-tidak-valid',
      });
    });

    it('PATCH /v1/activities/:id -> 404 saat aktivitas tidak ditemukan', async () => {
      const nonExistentId = new Types.ObjectId().toHexString();
      const res = await request(app.getHttpServer())
        .patch(`/v1/activities/${nonExistentId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ status: 'VISITED' })
        .expect(404);

      expect(res.body).toMatchObject({
        statusCode: 404,
        message: 'Aktivitas kunjungan tidak ditemukan.',
        path: `/v1/activities/${nonExistentId}`,
      });
    });

    it('PATCH /v1/activities/:id -> 200 berhasil memperbarui status kunjungan menjadi VISITED', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/v1/activities/${createdActivityId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ status: 'VISITED' })
        .expect(200);

      expect(res.body).toMatchObject({
        id: createdActivityId,
        entityId: 'ent-001',
        status: 'VISITED',
      });
    });
  });
});
