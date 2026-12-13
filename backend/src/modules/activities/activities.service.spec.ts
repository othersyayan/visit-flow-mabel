import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';

import { Activities } from './schema/activities.schema';
import { ActivitiesService } from './activities.service';
import { Entities } from '../entities/schema/entities.schema';

describe('ActivitiesService', () => {
  let service: ActivitiesService;

  const mockActivityModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  const mockEntityModel = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActivitiesService,
        {
          provide: getModelToken(Activities.name),
          useValue: mockActivityModel,
        },
        { provide: getModelToken(Entities.name), useValue: mockEntityModel },
      ],
    }).compile();

    service = module.get<ActivitiesService>(ActivitiesService);
    jest.clearAllMocks();
  });

  it('melempar BadRequestException jika tanggal from > to', async () => {
    await expect(
      service.findAll({ from: '2026-03-20', to: '2026-03-10' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('menerapkan filter inklusif ($gte & $lte) dan menghitung summary dengan benar', async () => {
    const mockItems = [
      { _id: '1', status: 'VISITED', visitDate: '2026-03-01' },
      { _id: '2', status: 'NOT_VISITED', visitDate: '2026-03-15' },
      { _id: '3', status: 'VISITED', visitDate: '2026-03-31' },
    ];

    mockActivityModel.find.mockReturnValue({
      sort: () => ({ lean: jest.fn().mockResolvedValue(mockItems) }),
    });

    const result = await service.findAll({
      segment: 'B2G',
      from: '2026-03-01',
      to: '2026-03-31',
    });

    expect(mockActivityModel.find).toHaveBeenCalledWith({
      segment: 'B2G',
      visitDate: { $gte: '2026-03-01', $lte: '2026-03-31' },
    });
    expect(result.summary).toEqual({ total: 3, visited: 2, notVisited: 1 });
  });

  it('membuat rencana kunjungan dengan default status NOT_VISITED saat entitas ditemukan di master', async () => {
    mockEntityModel.findOne.mockReturnValue({
      lean: jest.fn().mockResolvedValue({
        code: 'ent-001',
        name: 'Kantor Layanan Melati',
        type: 'Instansi',
        region: 'Bandung',
      }),
    });

    mockActivityModel.create.mockImplementation((payload) => {
      const doc = {
        _id: 'new-id',
        ...payload,
        status: payload.status ?? 'NOT_VISITED',
      };
      return {
        toObject: () => doc,
      };
    });

    const created = await service.create({
      entityId: 'ent-001',
      segment: 'B2G',
      visitDate: '2026-03-15',
      salesName: 'Raka Pratama',
    });

    expect(created.status).toBe('NOT_VISITED');
  });

  it('melempar BadRequestException saat format ObjectId tidak valid pada updateStatus', async () => {
    await expect(
      service.update('invalid-id', { status: 'VISITED' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('melempar NotFoundException saat aktivitas tidak ditemukan pada updateStatus', async () => {
    mockActivityModel.findByIdAndUpdate.mockReturnValue({
      lean: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.update('6650a1b2c3d4e5f6a7b8c9d1', { status: 'VISITED' }),
    ).rejects.toThrow(NotFoundException);
  });
});
