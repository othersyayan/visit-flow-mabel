import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';

import { Entities } from './schema/entities.schema';
import { EntitiesService } from './entities.service';
import { Activities } from '../activities/schema/activities.schema';

describe('EntitiesService', () => {
  let service: EntitiesService;

  const mockEntityModel = {
    find: jest.fn(),
  };

  const mockActivityModel = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntitiesService,
        { provide: getModelToken(Entities.name), useValue: mockEntityModel },
        {
          provide: getModelToken(Activities.name),
          useValue: mockActivityModel,
        },
      ],
    }).compile();

    service = module.get<EntitiesService>(EntitiesService);
    jest.clearAllMocks();
  });

  it('mengembalikan master data tanpa duplikasi (name + type) dan mempertahankan nama sama dengan type berbeda', async () => {
    const masterRows = [
      {
        code: 'ent-001',
        name: 'Kantor Layanan Melati',
        type: 'Instansi',
        segment: 'B2G',
        region: 'Bandung',
      },
      {
        code: 'ent-001-dup',
        name: 'kantor layanan melati',
        type: 'instansi',
        segment: 'B2G',
        region: 'Bandung',
      },
      {
        code: 'ent-003',
        name: 'Kantor Layanan Melati',
        type: 'Perusahaan',
        segment: 'B2B',
        region: 'Bekasi',
      },
    ];

    mockEntityModel.find.mockReturnValue({
      sort: () => ({ lean: jest.fn().mockResolvedValue(masterRows) }),
    });

    const result = await service.findEntities({ search: 'melati' });

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      id: 'ent-001',
      type: 'Instansi',
      source: 'MASTER',
    });
    expect(result[1]).toMatchObject({
      id: 'ent-003',
      type: 'Perusahaan',
      source: 'MASTER',
    });
    expect(mockActivityModel.find).not.toHaveBeenCalled();
  });

  it('fallback ke riwayat aktivitas jika master data tidak ditemukan', async () => {
    mockEntityModel.find.mockReturnValue({
      sort: () => ({ lean: jest.fn().mockResolvedValue([]) }),
    });

    const historyRows = [
      {
        entityId: 'ent-hist-001',
        entityName: 'Balai Diklat Arsip Melati',
        entityType: 'Instansi',
        segment: 'B2G',
        region: 'Bandung',
      },
      {
        entityId: 'ent-hist-001',
        entityName: 'Balai Diklat Arsip Melati',
        entityType: 'Instansi',
        segment: 'B2G',
        region: 'Bandung',
      },
    ];

    mockActivityModel.find.mockReturnValue({
      sort: () => ({ lean: jest.fn().mockResolvedValue(historyRows) }),
    });

    const result = await service.findEntities({ search: 'arsip' });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: 'ent-hist-001',
      name: 'Balai Diklat Arsip Melati',
      source: 'HISTORY_FALLBACK',
    });
  });
});
