import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { API_BASE } from '../lib/api';
import { PageHeader } from '../components/ui';

const PROMPTS = [
  'Add ABC Technologies as a new customer. Contact: ops@abctech.com, interested in a website redesign. Follow up next Monday.',
  'Show me all my customers who are Interested.',
  'What follow-ups are overdue? Draft a short check-in email for each.',
  'Get ABC Technologies from ClientFlow. What is its status now?',
  'Mark the follow-up with ABC Technologies as done and add a note that they signed the contract.',
  'How is my pipeline looking this week?',
];

function CopyButton({ text }) {
  const [done, setDone] = useState(false);
  return (
    <button className="btn-ghost shrink-0" onClick={async () => { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {done ? <Check className="h-4 w-4 text-pine" /> : <Copy className="h-4 w-4" />} {done ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function Connect() {
  const mcpUrl = `${API_BASE || window.location.origin}/mcp`;
  return (
    <>
      <PageHeader title="Connect Claude" description="ClientFlow has no AI inside. You connect your own Claude plan, and Claude reads and updates your customers through MCP." />
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="panel p-5 sm:p-6 lg:col-span-3" aria-labelledby="steps-h">
          <h2 id="steps-h" className="font-bold">Set it up once</h2>
          <ol className="mt-4 flex flex-col gap-5 text-sm">
            <li>
              <p className="font-semibold">1. Copy your ClientFlow connector URL</p>
              <div className="mt-2 flex gap-2"><code className="field flex-1 overflow-x-auto whitespace-nowrap bg-paper">{mcpUrl}</code><CopyButton text={mcpUrl} /></div>
              <p className="mt-1.5 text-xs text-muted">If your workspace uses an access key, add <code>?key=YOUR_KEY</code> to the end.</p>
            </li>
            <li><p className="font-semibold">2. Add it to Claude</p><p className="mt-1 text-muted">In Claude, open Settings, then Connectors, choose “Add custom connector”, name it ClientFlow and paste the URL.</p></li>
            <li><p className="font-semibold">3. Turn it on in a chat</p><p className="mt-1 text-muted">In a new chat, open the tools menu and make sure ClientFlow is enabled. Claude asks before it changes anything the first time.</p></li>
            <li><p className="font-semibold">4. Ask in plain words</p><p className="mt-1 text-muted">New records appear on the Customers page within a few seconds, marked “via Claude”.</p></li>
          </ol>
        </section>
        <section className="panel p-5 sm:p-6 lg:col-span-2" aria-labelledby="try-h">
          <h2 id="try-h" className="font-bold">Things to try</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {PROMPTS.map((p) => <li key={p} className="rounded-lg bg-paper px-3 py-2.5 text-sm leading-relaxed">“{p}”</li>)}
          </ul>
          <h3 className="mt-6 text-sm font-bold">What Claude can do here</h3>
          <p className="mt-1 text-sm text-muted">create_customer, list_customers, get_customer, update_customer, delete_customer and get_dashboard_stats.</p>
        </section>
      </div>
    </>
  );
}
