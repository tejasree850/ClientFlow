// Call a ClientFlow MCP tool from the command line, the same way Claude does.
// Usage: node scripts/mcp-call.js <url> <tool> '<json args>'
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const [url = 'http://localhost:4000/mcp', tool, args = '{}'] = process.argv.slice(2);
const client = new Client({ name: 'clientflow-cli', version: '1.0.0' });
await client.connect(new StreamableHTTPClientTransport(new URL(url)));
if (!tool) {
  const { tools } = await client.listTools();
  console.log(tools.map((t) => `${t.name}: ${t.description}`).join('\n'));
} else {
  const r = await client.callTool({ name: tool, arguments: JSON.parse(args) });
  console.log(r.content.map((c) => c.text).join('\n'));
}
await client.close();
