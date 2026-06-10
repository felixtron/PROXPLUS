import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Extract tenant from subdomain or header
    const host = req.headers.host || '';
    const subdomain = host.split('.')[0];
    const tenantId = req.headers['x-tenant-id'] as string || req.params.tenantId;

    if (tenantId) {
      (req as any).tenantId = tenantId;
    } else if (subdomain && subdomain !== 'localhost' && subdomain !== 'api') {
      (req as any).subdomain = subdomain;
    }

    next();
  }
}
