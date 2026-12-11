import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/clientflow',
  // Comma-separated list of allowed browser origins, e.g. https://clientflow.vercel.app
  corsOrigins: (process.env.CORS_ORIGIN || '*').split(',').map((s) => s.trim()).filter(Boolean),
  // Optional shared secret for the MCP endpoint. If set, Claude must connect with ?key=<value>
  mcpAccessKey: process.env.MCP_ACCESS_KEY || '',
  // Timezone used to decide what "today" and "overdue" mean
  timezone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
  publicAppUrl: process.env.PUBLIC_APP_URL || '',
};
