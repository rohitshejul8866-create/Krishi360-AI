import { z } from 'zod';
import type { AppConfig } from '../config/env';
import type { Container } from '../container';
import { getContainer } from '../container';
import { withHttp } from '../middleware/withHttp';
import type { Route } from './router';
import { lazyRouter } from './router';

export const buyerDemandSchema = z.object({
  buyerName: z.string().trim().min(2).max(120),
  crop: z.string().trim().min(2).max(80),
  requiredQuantityQuintals: z.number().positive(),
  gradeNeeded: z.string().trim().min(2).max(80),
  maxPricePerQtl: z.number().positive(),
  paymentTimelineDays: z.number().int().positive(),
  location: z.string().trim().min(2).max(120),
});

export const collectiveLotSchema = z.object({
  fpoName: z.string().trim().min(2).max(120),
  crop: z.string().trim().min(2).max(80),
  quantityQuintals: z.number().positive(),
  qualityGrade: z.enum(['Grade A (Export)', 'Grade B (Standard)', 'Fair Average Quality (FAQ)']),
  targetPricePerQtl: z.number().positive(),
  location: z.string().trim().min(2).max(120),
});

export function buildBuyerMatchingRoutes(config: AppConfig, _container: Container): Route[] {
  return [
    {
      method: 'GET',
      resource: '/buyers/demands',
      handler: withHttp({ auth: 'required' }, config, async () => {
        return {
          data: [
            {
              id: 'bd-1',
              buyerName: 'Reliance Fresh Mart',
              crop: 'Tomato',
              requiredQuantityQuintals: 40,
              gradeNeeded: 'Grade B (Standard)',
              maxPricePerQtl: 2650,
              paymentTimelineDays: 7,
              location: 'Mumbai DC',
              status: 'active',
            },
            {
              id: 'bd-2',
              buyerName: 'Metro Wholesale',
              crop: 'Wheat',
              requiredQuantityQuintals: 120,
              gradeNeeded: 'FAQ (Fair Average Quality)',
              maxPricePerQtl: 2480,
              paymentTimelineDays: 3,
              location: 'Pune Hub',
              status: 'active',
            },
          ],
        };
      }),
    },
    {
      method: 'POST',
      resource: '/buyers/demands',
      handler: withHttp({ auth: 'required', body: buyerDemandSchema }, config, async (ctx) => {
        const demand = {
          id: `bd-${Date.now()}`,
          ...ctx.body,
          status: 'active',
        };
        return { status: 201, data: demand };
      }),
    },
    {
      method: 'GET',
      resource: '/buyers/lots',
      handler: withHttp({ auth: 'required' }, config, async () => {
        return {
          data: [
            {
              id: 'lot-1',
              fpoName: 'Nashik Onion Growers FPO',
              crop: 'Onion',
              quantityQuintals: 50,
              qualityGrade: 'Grade A (Export)',
              targetPricePerQtl: 2300,
              location: 'Lasalgaon, Nashik',
              status: 'open',
              createdAt: '2026-11-27',
            },
            {
              id: 'lot-2',
              fpoName: 'Sahyadri Grape Farmers Co-op',
              crop: 'Grapes',
              quantityQuintals: 30,
              qualityGrade: 'Grade A (Export)',
              targetPricePerQtl: 6200,
              location: 'Dindori, Nashik',
              status: 'matched',
              buyerName: 'Apex Agro Exports',
              createdAt: '2026-11-26',
            },
          ],
        };
      }),
    },
    {
      method: 'POST',
      resource: '/buyers/lots',
      handler: withHttp({ auth: 'required', body: collectiveLotSchema }, config, async (ctx) => {
        const lot = {
          id: `lot-${Date.now()}`,
          ...ctx.body,
          status: 'open',
          createdAt: new Date().toISOString().slice(0, 10),
        };
        return { status: 201, data: lot };
      }),
    },
    {
      method: 'GET',
      resource: '/buyers/audit',
      handler: withHttp({ auth: 'required', roles: ['admin'] }, config, async () => {
        return {
          data: {
            buyersCount: 12,
            activeContracts: 8,
            totalTradedQuintals: 1420,
            auditRecords: [
              { id: 'aud-1', buyer: 'Reliance Fresh Mart', crop: 'Tomato', volumeQtl: 40, farmerGroup: 'Nashik Agro FPO', status: 'Settled', date: '2026-11-28' },
              { id: 'aud-2', buyer: 'Apex Agro Exports', crop: 'Grapes', volumeQtl: 30, farmerGroup: 'Sahyadri Grape Farmers Co-op', status: 'In Transit', date: '2026-11-27' },
            ],
          },
        };
      }),
    },
  ];
}

export const handler = lazyRouter(() => {
  const container = getContainer();
  return { routes: buildBuyerMatchingRoutes(container.config, container), config: container.config };
});
