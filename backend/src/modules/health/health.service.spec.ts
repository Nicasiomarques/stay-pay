import { Test, TestingModule } from '@nestjs/testing';
import { HealthService } from './health.service';
import { PrismaService } from '@config/prisma/prisma.service';

describe('HealthService', () => {
  let service: HealthService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    $queryRaw: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
    prismaService = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  describe('check', () => {
    it('should return healthy status when all checks pass', async () => {
      mockPrismaService.$queryRaw.mockResolvedValue(undefined);

      const result = await service.check();

      expect(result).toEqual({
        status: 'healthy',
        timestamp: expect.any(String),
        services: {
          database: 'up',
        },
        version: expect.any(String),
      });
      expect(prismaService.$queryRaw).toHaveBeenCalled();
    });

    it('should return degraded status when database is down', async () => {
      mockPrismaService.$queryRaw.mockRejectedValue(new Error('Connection failed'));

      const result = await service.check();

      expect(result.status).toBe('degraded');
      expect(result.services.database).toBe('down');
    });
  });
});
