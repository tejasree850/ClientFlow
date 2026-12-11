import { Router } from 'express';
import * as svc from '../services/customerService.js';
import { dbState } from '../db.js';

const r = Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

r.get('/health', (_req, res) => {
  const db = dbState();
  res.status(db === 'connected' ? 200 : 503).json({ ok: db === 'connected', db, time: new Date().toISOString() });
});

r.get('/dashboard', wrap(async (_req, res) => res.json(await svc.getDashboardStats())));
r.get('/activities', wrap(async (req, res) => res.json(await svc.listActivities(req.query.limit))));
r.get('/follow-ups', wrap(async (req, res) => res.json(await svc.listFollowUps(req.query.type))));

r.get('/customers', wrap(async (req, res) => res.json(await svc.listCustomers(req.query))));
r.post('/customers', wrap(async (req, res) => res.status(201).json(await svc.createCustomer(req.body, 'web'))));
r.get('/customers/:id', wrap(async (req, res) => res.json(await svc.getCustomer({ id: req.params.id }))));
r.patch('/customers/:id', wrap(async (req, res) => res.json(await svc.updateCustomer({ id: req.params.id }, req.body, 'web'))));
r.put('/customers/:id', wrap(async (req, res) => res.json(await svc.updateCustomer({ id: req.params.id }, req.body, 'web'))));
r.delete('/customers/:id', wrap(async (req, res) => res.json(await svc.deleteCustomer({ id: req.params.id }, 'web'))));

export default r;
