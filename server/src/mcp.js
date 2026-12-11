import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import * as svc from './services/customerService.js';
import { customerFields, SORT_FIELDS } from './services/validation.js';
import { STATUSES } from './models/Customer.js';
import { config } from './config.js';

const ok = (data, summary) => ({
  content: [{ type: 'text', text: `${summary}\n\n${JSON.stringify(data, null, 2)}` }],
});

const fail = (err) => ({
  isError: true,
  content: [{
    type: 'text',
    text: `Error: ${err.message}${err.details ? `\n${JSON.stringify(err.details, null, 2)}` : ''}`,
  }],
});

const run = (fn) => async (args) => {
  try {
    return await fn(args);
  } catch (err) {
    if (!err.status) console.error('[mcp] tool error', err);
    return fail(err.status ? err : new Error('Internal error while talking to the database'));
  }
};

const ref = {
  id: z.string().optional().describe('Customer id (preferred, returned by list_customers/create_customer)'),
  name: z.string().optional().describe('Exact customer name, company or email, used when the id is unknown'),
};

const link = (id) => (config.publicAppUrl ? `${config.publicAppUrl.replace(/\/$/, '')}/customers/${id}` : undefined);

export function buildMcpServer() {
  const server = new McpServer(
    { name: 'clientflow', version: '1.0.0' },
    {
      instructions:
        'ClientFlow is a CRM. Use these tools to add, find, update and delete customers and to check follow-ups. ' +
        `Statuses: ${STATUSES.join(', ')}. Dates are YYYY-MM-DD. Look a customer up with list_customers or get_customer before updating or deleting when you do not have its id.`,
    }
  );

  server.registerTool(
    'create_customer',
    {
      title: 'Create customer',
      description: 'Add a new customer to the ClientFlow CRM. Returns the saved record with its id and a link to open it in ClientFlow.',
      inputSchema: customerFields,
    },
    run(async (args) => {
      const c = await svc.createCustomer(args, 'claude');
      return ok({ ...c, url: link(c.id) }, `Created customer "${c.name}" (id ${c.id}).`);
    })
  );

  server.registerTool(
    'list_customers',
    {
      title: 'List customers',
      description: 'Search, filter and sort customers. Use search for free text across name, email, company, phone and service.',
      inputSchema: {
        search: z.string().optional().describe('Free-text search'),
        status: z.enum(STATUSES).optional().describe('Only customers with this status'),
        followUp: z.enum(['upcoming', 'today', 'overdue', 'completed', 'none']).optional().describe('Filter by follow-up state'),
        sort: z.enum(SORT_FIELDS).optional().describe('Sort field (default createdAt)'),
        order: z.enum(['asc', 'desc']).optional().describe('Sort order (default desc)'),
        page: z.number().int().min(1).optional(),
        limit: z.number().int().min(1).max(100).optional().describe('Results per page (default 20, max 100)'),
      },
      annotations: { readOnlyHint: true },
    },
    run(async (args) => {
      const res = await svc.listCustomers(args);
      return ok(res, `Found ${res.total} customer(s); showing page ${res.page} of ${res.pages}.`);
    })
  );

  server.registerTool(
    'get_customer',
    {
      title: 'Get customer',
      description: 'Get one customer with full details and recent activity, by id or by name/company/email.',
      inputSchema: ref,
      annotations: { readOnlyHint: true },
    },
    run(async ({ id, name }) => {
      const c = await svc.getCustomer({ id, name });
      return ok({ ...c, url: link(c.id) }, `Customer "${c.name}" — status ${c.status}.`);
    })
  );

  server.registerTool(
    'update_customer',
    {
      title: 'Update customer',
      description: 'Update fields on an existing customer (status, follow-up date, notes, contact details...). Only the fields you pass are changed. Set followUpDone=true to complete a follow-up.',
      inputSchema: { ...ref, ...Object.fromEntries(Object.entries(customerFields).map(([k, v]) => [k === 'name' ? 'newName' : k, k === 'name' ? v.optional().describe('Rename the customer') : v])) },
    },
    run(async ({ id, name, newName, ...fields }) => {
      if (newName) fields.name = newName;
      const c = await svc.updateCustomer({ id, name }, fields, 'claude');
      return ok({ ...c, url: link(c.id) }, `Updated customer "${c.name}".`);
    })
  );

  server.registerTool(
    'delete_customer',
    {
      title: 'Delete customer',
      description: 'Permanently delete a customer. Confirm with the user before calling this.',
      inputSchema: ref,
      annotations: { destructiveHint: true },
    },
    run(async ({ id, name }) => {
      const res = await svc.deleteCustomer({ id, name }, 'claude');
      return ok(res, `Deleted customer "${res.name}".`);
    })
  );

  server.registerTool(
    'get_dashboard_stats',
    {
      title: 'Get dashboard stats',
      description: 'Pipeline overview: customer counts by status, conversion rate, pending/overdue/due-today follow-ups, the next follow-ups and recent activity.',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    run(async () => ok(await svc.getDashboardStats(), 'ClientFlow dashboard stats.'))
  );

  return server;
}

/** Optional shared-key guard: ?key=... or Authorization: Bearer ... */
function authorized(req) {
  if (!config.mcpAccessKey) return true;
  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return req.query.key === config.mcpAccessKey || bearer === config.mcpAccessKey;
}

/**
 * Stateless Streamable HTTP: a fresh server + transport per request.
 * Works behind load balancers and survives restarts on Render with no session store.
 */
export function mountMcp(app) {
  app.post('/mcp', async (req, res) => {
    if (!authorized(req)) {
      return res.status(401).json({ jsonrpc: '2.0', error: { code: -32001, message: 'Invalid or missing access key' }, id: null });
    }
    const server = buildMcpServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => {
      transport.close();
      server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      console.error('[mcp] request failed', err);
      if (!res.headersSent) {
        res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal server error' }, id: null });
      }
    }
  });

  const notAllowed = (_req, res) =>
    res.status(405).json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed. Use POST.' }, id: null });
  app.get('/mcp', notAllowed);
  app.delete('/mcp', notAllowed);
}
