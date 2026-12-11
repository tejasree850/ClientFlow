import mongoose from 'mongoose';
import { Customer, STATUSES } from '../models/Customer.js';
import { Activity } from '../models/Activity.js';
import { AppError, badRequest, notFound } from '../errors.js';
import { createSchema, updateSchema, listSchema, formatZodError } from './validation.js';
import { today, addDays } from '../dates.js';

function parse(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (!result.success) throw badRequest('Validation failed', formatZodError(result.error));
  return result.data;
}

const prettyDate = (ymd) => new Date(`${ymd}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function log(customer, type, message, source) {
  await Activity.create({ customerId: customer._id, customerName: customer.name, type, message, source });
}

function followUpFilter(kind) {
  const t = today();
  switch (kind) {
    case 'upcoming':
      return { followUpDone: false, followUpDate: { $gte: t } };
    case 'today':
      return { followUpDone: false, followUpDate: t };
    case 'overdue':
      return { followUpDone: false, followUpDate: { $ne: null, $lt: t } };
    case 'completed':
      return { followUpDone: true };
    case 'none':
      return { followUpDate: null };
    default:
      return {};
  }
}

export async function createCustomer(input, source = 'web') {
  const data = parse(createSchema, input);
  if (data.followUpDone && !data.followUpDate) delete data.followUpDone;
  const customer = await Customer.create({
    ...data,
    followUpCompletedAt: data.followUpDone ? new Date() : null,
    source,
  });
  await log(customer, 'created', `Added ${customer.name}${customer.company && customer.company !== customer.name ? ` (${customer.company})` : ''}`, source);
  if (customer.followUpDate) {
    await log(customer, 'follow_up_scheduled', `Follow-up set for ${prettyDate(customer.followUpDate)}`, source);
  }
  return customer.toJSON();
}

export async function listCustomers(query) {
  const q = parse(listSchema, query);
  const filter = { ...followUpFilter(q.followUp) };
  if (q.status) filter.status = q.status;
  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { company: rx }, { phone: rx }, { service: rx }];
  }
  const sort = { [q.sort]: q.order === 'asc' ? 1 : -1, _id: -1 };
  const [items, total] = await Promise.all([
    Customer.find(filter).sort(sort).skip((q.page - 1) * q.limit).limit(q.limit),
    Customer.countDocuments(filter),
  ]);
  return {
    items: items.map((c) => c.toJSON()),
    total,
    page: q.page,
    limit: q.limit,
    pages: Math.max(1, Math.ceil(total / q.limit)),
  };
}

/** Find one customer by id, or by an exact (case-insensitive) name/company/email match. */
export async function resolveCustomer({ id, name } = {}) {
  if (id) {
    if (!mongoose.isValidObjectId(id)) throw badRequest(`"${id}" is not a valid customer id`);
    const c = await Customer.findById(id);
    if (!c) throw notFound(`No customer with id ${id}`);
    return c;
  }
  if (name && name.trim()) {
    const rx = new RegExp(`^${escapeRegex(name.trim())}$`, 'i');
    const matches = await Customer.find({ $or: [{ name: rx }, { company: rx }, { email: rx }] }).limit(6);
    if (matches.length === 1) return matches[0];
    if (matches.length === 0) {
      // Fall back to a partial match so "ABC" still finds "ABC Technologies"
      const partial = await Customer.find({ $or: [{ name: new RegExp(escapeRegex(name.trim()), 'i') }, { company: new RegExp(escapeRegex(name.trim()), 'i') }] }).limit(6);
      if (partial.length === 1) return partial[0];
      if (partial.length === 0) throw notFound(`No customer matches "${name}"`);
      throw new AppError(409, `Several customers match "${name}". Use one of these ids.`, partial.map((c) => ({ id: String(c._id), name: c.name, company: c.company })));
    }
    throw new AppError(409, `Several customers are named "${name}". Use one of these ids.`, matches.map((c) => ({ id: String(c._id), name: c.name, company: c.company })));
  }
  throw badRequest('Provide a customer id or name');
}

export async function getCustomer(ref) {
  const c = await resolveCustomer(ref);
  const activities = await Activity.find({ customerId: c._id }).sort({ createdAt: -1 }).limit(20);
  return { ...c.toJSON(), activities: activities.map((a) => a.toJSON()) };
}

export async function updateCustomer(ref, input, source = 'web') {
  const data = parse(updateSchema, input);
  const customer = await resolveCustomer(ref);
  const before = customer.toObject();

  // A new follow-up date re-opens the follow-up unless the caller says otherwise
  if (data.followUpDate !== undefined && data.followUpDate !== before.followUpDate && data.followUpDone === undefined) {
    data.followUpDone = false;
  }
  if (data.followUpDone === true && !before.followUpDone) data.followUpCompletedAt = new Date();
  if (data.followUpDone === false) data.followUpCompletedAt = null;

  customer.set(data);
  await customer.save();

  const changed = Object.keys(data).filter((k) => k !== 'followUpCompletedAt' && String(before[k] ?? '') !== String(customer[k] ?? ''));
  if (data.status && data.status !== before.status) {
    await log(customer, 'status_changed', `Status changed from ${before.status} to ${data.status}`, source);
  }
  if (data.followUpDone === true && !before.followUpDone) {
    await log(customer, 'follow_up_completed', 'Follow-up completed', source);
  }
  if (data.followUpDate && data.followUpDate !== before.followUpDate) {
    await log(customer, 'follow_up_scheduled', `Follow-up set for ${prettyDate(data.followUpDate)}`, source);
  }
  const other = changed.filter((k) => !['status', 'followUpDone', 'followUpDate'].includes(k));
  if (other.length) await log(customer, 'updated', `Updated ${other.join(', ')}`, source);

  return customer.toJSON();
}

export async function deleteCustomer(ref, source = 'web') {
  const customer = await resolveCustomer(ref);
  await customer.deleteOne();
  await log(customer, 'deleted', `Deleted ${customer.name}`, source);
  return { id: String(customer._id), name: customer.name, deleted: true };
}

export async function listActivities(limit = 15) {
  const n = Math.min(Math.max(Number(limit) || 15, 1), 100);
  const items = await Activity.find().sort({ createdAt: -1 }).limit(n);
  return items.map((a) => a.toJSON());
}

export async function getDashboardStats() {
  const t = today();
  const weekEnd = addDays(t, 7);
  const [byStatusRaw, total, overdue, dueToday, upcomingWeek, pending, completed, recentActivities, nextFollowUps] = await Promise.all([
    Customer.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Customer.countDocuments(),
    Customer.countDocuments(followUpFilter('overdue')),
    Customer.countDocuments(followUpFilter('today')),
    Customer.countDocuments({ followUpDone: false, followUpDate: { $gte: t, $lte: weekEnd } }),
    Customer.countDocuments({ followUpDone: false, followUpDate: { $ne: null } }),
    Customer.countDocuments(followUpFilter('completed')),
    listActivities(10),
    Customer.find({ followUpDone: false, followUpDate: { $ne: null } }).sort({ followUpDate: 1 }).limit(6),
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const row of byStatusRaw) byStatus[row._id] = row.count;
  const decided = byStatus.Converted + byStatus['Not Interested'];
  return {
    today: t,
    totalCustomers: total,
    newCustomers: byStatus.New,
    interestedCustomers: byStatus.Interested,
    convertedCustomers: byStatus.Converted,
    byStatus,
    conversionRate: decided ? Math.round((byStatus.Converted / decided) * 100) : null,
    followUps: { pending, overdue, dueToday, dueNext7Days: upcomingWeek, completed },
    nextFollowUps: nextFollowUps.map((c) => c.toJSON()),
    recentActivities,
  };
}

export async function listFollowUps(type = 'upcoming') {
  if (!['upcoming', 'overdue', 'completed', 'today'].includes(type)) throw badRequest('type must be upcoming, today, overdue or completed');
  const sort = type === 'completed' ? { followUpCompletedAt: -1 } : { followUpDate: 1 };
  const items = await Customer.find(followUpFilter(type)).sort(sort).limit(200);
  return items.map((c) => c.toJSON());
}
