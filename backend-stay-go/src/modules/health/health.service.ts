import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';

export interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    database: 'up' | 'down';
  };
  version: string;
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthCheckResult> {
    const checks = await Promise.allSettled([
      this.checkDatabase(),
    ]);

    const databaseStatus = checks[0].status === 'fulfilled' && (checks[0] as any).value ? 'up' : 'down';
    const allHealthy = checks.every((r) => r.status === 'fulfilled' && (r as any).value);

    const status = allHealthy ? 'healthy' : 'degraded';

    this.logger.log(`Health check completed. Status: ${status}`);

    return {
      status,
      timestamp: new Date().toISOString(),
      services: {
        database: databaseStatus,
      },
      version: process.env.npm_package_version || '1.0.0',
    };
  }

  private async checkDatabase(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      this.logger.error('Database health check failed', error);
      return false;
    }
  }
}
