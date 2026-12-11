// Runs against a real MongoDB (TEST_MONGODB_URI or local) and a real MCP client over HTTP.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createApp } from '../src/app.js';
import { connectDb } from '../src/db.js';
import { today, addDays } from '../src/dates.js';

const URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/clientflow_test';
let server, base, mcp;

const api = async (path, opts = {}) => {
  const res = await fetch(`${base}/api${path}`, {
    ...opts,
    headers: { 'content-type': 'application/json' },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};

const call = async (name, args = {}) => {
  const r = await mcp.callTool({ name, arguments: args });
  const text = r.content[0].text;
  const json = text.includes('\n\n') ? JSON.parse(text.slice(text.indexOf('\n\n') + 2)) : null;
  return { isError: !!r.isError, text, json };
};

before(async () => {
  await connectDb(URI);
  await mongoose.connection.dropDatabase();
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
  mcp = new Client({ name: 'e2e-test', version: '1.0.0' });
  await mcp.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
});

after(async () => {
  await mcp.close();
  server.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('health check reports a connected database', async () => {
  const r = await api('/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.db, 'connected');
});

test('MCP exposes exactly the six tools with schemas', async () => {
  const { tools } = await mcp.listTools();
  const names = tools.map((t) => t.name).sort();
  assert.deepEqual(names, ['create_customer', 'delete_customer', 'get_customer', 'get_dashboard_stats', 'list_customers', 'update_customer']);
  const create = tools.find((t) => t.name === 'create_customer');
  assert.ok(create.inputSchema.properties.name);
  assert.ok(create.inputSchema.required.includes('name'));
});

test('demo flow: Claude creates -> website edits -> Claude sees the change', async () => {
  // 1. Claude creates the customer via MCP
  const created = await call('create_customer', {
    name: 'ABC Technologies', email: 'ops@abctech.com', company: 'ABC Technologies',
    service: 'Website redesign', followUpDate: addDays(today(), 3),
  });
  assert.equal(created.isError, false, created.text);
  const id = created.json.id;

  // 2. It is in MongoDB and visible through the website's REST API
  const list = await api('/customers?search=ABC');
  assert.equal(list.body.total, 1);
  assert.equal(list.body.items[0].source, 'claude');

  // 3. The person edits the status in the website
  const edited = await api(`/customers/${id}`, { method: 'PATCH', body: { status: 'Converted' } });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.status, 'Converted');

  // 4. Claude fetches it again, by name, and sees Converted
  const got = await call('get_customer', { name: 'abc technologies' });
  assert.equal(got.json.status, 'Converted');
  assert.ok(got.json.activities.some((a) => a.type === 'status_changed' && a.source === 'web'));
});

test('REST CRUD with validation, search, filter and sort', async () => {
  const bad = await api('/customers', { method: 'POST', body: { name: '', email: 'nope' } });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.details.length >= 2);

  const badStatus = await api('/customers', { method: 'POST', body: { name: 'X', status: 'Maybe' } });
  assert.equal(badStatus.status, 400);

  for (const [name, status] of [['Zed Studio', 'Interested'], ['Alpha Ltd', 'New'], ['Mona Rao', 'Contacted']]) {
    const r = await api('/customers', { method: 'POST', body: { name, status, email: `${name.split(' ')[0].toLowerCase()}@x.com` } });
    assert.equal(r.status, 201);
  }
  const interested = await api('/customers?status=Interested');
  assert.deepEqual(interested.body.items.map((c) => c.name), ['Zed Studio']);

  const sorted = await api('/customers?sort=name&order=asc');
  const names = sorted.body.items.map((c) => c.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));

  const one = sorted.body.items.find((c) => c.name === 'Mona Rao');
  const detail = await api(`/customers/${one.id}`);
  assert.equal(detail.body.email, 'mona@x.com');

  assert.equal((await api('/customers/123')).status, 400);
  assert.equal((await api('/customers/507f1f77bcf86cd799439011')).status, 404);

  const del = await api(`/customers/${one.id}`, { method: 'DELETE' });
  assert.equal(del.body.deleted, true);
  assert.equal((await api(`/customers/${one.id}`)).status, 404);
});

test('follow-ups: overdue, upcoming, completed and dashboard stats', async () => {
  const late = await api('/customers', { method: 'POST', body: { name: 'Late Co', followUpDate: addDays(today(), -2) } });
  await api('/customers', { method: 'POST', body: { name: 'Today Co', followUpDate: today() } });

  const overdue = await api('/follow-ups?type=overdue');
  assert.deepEqual(overdue.body.map((c) => c.name), ['Late Co']);

  let stats = (await api('/dashboard')).body;
  assert.equal(stats.followUps.overdue, 1);
  assert.equal(stats.followUps.dueToday, 1);

  await api(`/customers/${late.body.id}`, { method: 'PATCH', body: { followUpDone: true } });
  const completed = await api('/follow-ups?type=completed');
  assert.ok(completed.body.some((c) => c.name === 'Late Co' && c.followUpCompletedAt));
  stats = (await api('/dashboard')).body;
  assert.equal(stats.followUps.overdue, 0);

  // Rescheduling re-opens the follow-up
  const resched = await api(`/customers/${late.body.id}`, { method: 'PATCH', body: { followUpDate: addDays(today(), 5) } });
  assert.equal(resched.body.followUpDone, false);
});

test('MCP list/search/update/delete and errors', async () => {
  const listed = await call('list_customers', { search: 'zed' });
  assert.equal(listed.json.total, 1);

  const upd = await call('update_customer', { name: 'Zed Studio', status: 'Converted', notes: 'Signed 6-month retainer' });
  assert.equal(upd.isError, false, upd.text);
  assert.equal(upd.json.status, 'Converted');
  const web = await api(`/customers/${upd.json.id}`);
  assert.equal(web.body.notes, 'Signed 6-month retainer');

  const invalid = await call('update_customer', { name: 'Zed Studio', followUpDate: '31-12-2026' });
  assert.equal(invalid.isError, true);

  const missing = await call('get_customer', { name: 'Nobody Inc' });
  assert.equal(missing.isError, true);
  assert.match(missing.text, /No customer matches/);

  const stats = await call('get_dashboard_stats');
  assert.equal(stats.json.convertedCustomers, 2);

  const del = await call('delete_customer', { id: upd.json.id });
  assert.equal(del.json.deleted, true);
  assert.equal((await api(`/customers/${upd.json.id}`)).status, 404);

  const acts = await api('/activities?limit=50');
  assert.ok(acts.body.some((a) => a.type === 'deleted' && a.source === 'claude'));
});

test('MCP endpoint rejects GET', async () => {
  const r = await fetch(`${base}/mcp`);
  assert.equal(r.status, 405);
});

test('optional MCP access key is enforced when configured', async () => {
  const { config } = await import('../src/config.js');
  config.mcpAccessKey = 'demo-secret';
  try {
    const denied = await fetch(`${base}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) });
    assert.equal(denied.status, 401);
    const keyed = new Client({ name: 'keyed', version: '1.0.0' });
    await keyed.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp?key=demo-secret`)));
    const { tools } = await keyed.listTools();
    assert.equal(tools.length, 6);
    await keyed.close();
  } finally {
    config.mcpAccessKey = '';
  }
});
