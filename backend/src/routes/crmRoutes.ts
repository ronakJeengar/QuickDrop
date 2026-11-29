import { Router } from 'express';
import { z } from 'zod';
import { asyncRoute, paramStr } from '../middleware/errorHandler';
import { CrmRepository } from '../repositories/CrmRepository';

const UpdateOrderSchema = z.object({
  stage: z
    .enum([
      'confirmed',
      'packing',
      'assigned',
      'out_for_delivery',
      'delivered',
      'cancelled',
    ])
    .optional(),
  riderName: z.string().min(2).optional(),
  riderPhone: z.string().min(6).optional(),
  etaMins: z.number().int().min(0).max(180).optional(),
  riderCheckpoint: z.string().min(2).optional(),
  cancelReason: z.string().optional(),
});

const OrderMessageSchema = z.object({
  sender: z.enum(['user', 'rider', 'crm_agent']).default('crm_agent'),
  text: z.string().min(1),
});

const ResolveTicketSchema = z.object({
  resolutionNote: z.string().default('Resolved by CRM team'),
});

const CustomerPatchSchema = z.object({
  fullName: z.string().min(2).optional(),
  email: z.string().email().optional(),
  preferredHub: z.string().min(2).optional(),
  isPassMember: z.boolean().optional(),
  walletDelta: z.number().int().optional(),
  loyaltyDelta: z.number().int().optional(),
});

export function createCrmRouter(crmRepo: CrmRepository): Router {
  const router = Router();

  router.get(
    '/dashboard',
    asyncRoute(async (_req, res) => {
      const data = await crmRepo.getDashboardStats();
      res.json({ data });
    }),
  );

  router.get(
    '/orders',
    asyncRoute(async (req, res) => {
      const stage =
        typeof req.query.stage === 'string' ? req.query.stage : 'all';
      const query =
        typeof req.query.q === 'string' ? req.query.q : undefined;
      const data = await crmRepo.listOrders({ stage, query });
      res.json({ data });
    }),
  );

  router.get(
    '/orders/:id',
    asyncRoute(async (req, res) => {
      const data = await crmRepo.getOrderDetail(paramStr(req.params.id));
      res.json({ data });
    }),
  );

  router.patch(
    '/orders/:id',
    asyncRoute(async (req, res) => {
      const parsed = UpdateOrderSchema.parse(req.body);
      const data = await crmRepo.updateOrderCrm(paramStr(req.params.id), parsed);
      res.json({ data });
    }),
  );

  router.post(
    '/orders/:id/messages',
    asyncRoute(async (req, res) => {
      const parsed = OrderMessageSchema.parse(req.body);
      const data = await crmRepo.addOrderMessage(
        paramStr(req.params.id),
        parsed.sender,
        parsed.text,
      );
      res.status(201).json({ data });
    }),
  );

  router.get(
    '/customers',
    asyncRoute(async (_req, res) => {
      const data = await crmRepo.listCustomers();
      res.json({ data });
    }),
  );

  router.patch(
    '/customers/:id',
    asyncRoute(async (req, res) => {
      const parsed = CustomerPatchSchema.parse(req.body);
      const data = await crmRepo.updateCustomerProfile(
        paramStr(req.params.id),
        parsed,
      );
      res.json({ data });
    }),
  );

  router.get(
    '/tickets',
    asyncRoute(async (req, res) => {
      const status =
        typeof req.query.status === 'string' ? req.query.status : 'all';
      const data = await crmRepo.listSupportTickets(status);
      res.json({ data });
    }),
  );

  router.patch(
    '/tickets/:id/resolve',
    asyncRoute(async (req, res) => {
      const parsed = ResolveTicketSchema.parse(req.body ?? {});
      const data = await crmRepo.resolveSupportTicket(
        paramStr(req.params.id),
        parsed.resolutionNote,
      );
      res.json({ data });
    }),
  );

  return router;
}
