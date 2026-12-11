import { z } from 'zod';
import { STATUSES } from '../models/Customer.js';

const ymd = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD')
  .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), 'Not a real date');

// Shared field shapes: used by REST validation and as MCP tool input schemas
export const customerFields = {
  name: z.string().trim().min(1, 'Name is required').max(120).describe('Customer or contact name, e.g. "ABC Technologies" or "Priya Sharma"'),
  email: z.string().trim().email('Enter a valid email').max(200).or(z.literal('')).optional().describe('Email address'),
  phone: z.string().trim().max(40).regex(/^[0-9+()\-.\s]*$/, 'Phone can contain digits, spaces and + ( ) - . only').optional().describe('Phone number'),
  company: z.string().trim().max(160).optional().describe('Company name'),
  service: z.string().trim().max(200).optional().describe('Service the customer is interested in'),
  status: z.enum(STATUSES).optional().describe(`Pipeline status. One of: ${STATUSES.join(', ')}`),
  followUpDate: ymd.nullable().optional().describe('Next follow-up date as YYYY-MM-DD, or null to clear it'),
  followUpDone: z.boolean().optional().describe('true marks the current follow-up as completed'),
  notes: z.string().max(5000).optional().describe('Free-text notes about the customer'),
};

export const createSchema = z.object(customerFields).strict();
export const updateSchema = z
  .object({ ...customerFields, name: customerFields.name.optional() })
  .strict()
  .refine((o) => Object.keys(o).length > 0, 'Provide at least one field to update');

export const SORT_FIELDS = ['createdAt', 'updatedAt', 'name', 'company', 'status', 'followUpDate'];

export const listSchema = z.object({
  search: z.string().trim().max(200).optional(),
  status: z.enum(STATUSES).optional(),
  followUp: z.enum(['upcoming', 'overdue', 'today', 'completed', 'none']).optional(),
  sort: z.enum(SORT_FIELDS).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export function formatZodError(err) {
  return err.issues.map((i) => ({ field: i.path.join('.') || undefined, message: i.message }));
}
