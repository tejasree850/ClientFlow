// Adds sample customers so the dashboard isn't empty. Usage: npm run seed  (add --reset to wipe first)
import mongoose from 'mongoose';
import { connectDb } from '../src/db.js';
import { Customer } from '../src/models/Customer.js';
import { Activity } from '../src/models/Activity.js';
import { createCustomer, updateCustomer } from '../src/services/customerService.js';
import { today, addDays } from '../src/dates.js';

const t = today();
const SAMPLE = [
  { name: 'Priya Sharma', company: 'Kaveri Interiors', email: 'priya@kaveriinteriors.in', phone: '+91 98450 11223', service: 'Brand identity', status: 'Interested', followUpDate: addDays(t, 1), notes: 'Wants a logo + brand guide before their Diwali launch. Budget around ₹80k.' },
  { name: 'Rohan Mehta', company: 'FitBox Studios', email: 'rohan@fitbox.co', phone: '+91 99000 45678', service: 'Instagram content retainer', status: 'Contacted', followUpDate: addDays(t, -2), notes: 'Sent proposal on email. Waiting for reply.' },
  { name: 'Ananya Iyer', company: 'Nilgiri Tea Co.', email: 'ananya@nilgiritea.com', service: 'Packaging design', status: 'Converted', followUpDate: addDays(t, 6), notes: 'Signed. Kick-off call scheduled.' },
  { name: 'Vikram Rao', company: 'Rao & Sons Logistics', email: 'vikram@raologistics.in', phone: '+91 90100 22334', service: 'Website redesign', status: 'New', followUpDate: t },
  { name: 'Meera Nair', company: 'Bloom Dental Clinic', email: 'hello@bloomdental.in', service: 'Google Ads setup', status: 'Interested', followUpDate: addDays(t, 3), notes: 'Two clinics. Asked for case studies.' },
  { name: 'Arjun Kapoor', company: 'Pixel Forge Games', email: 'arjun@pixelforge.gg', service: 'Pitch deck', status: 'Not Interested', notes: 'Went with in-house team. Check back next quarter.' },
  { name: 'Sara Thomas', company: 'GreenLeaf Organics', email: 'sara@greenleaf.org', phone: '+91 97300 88990', service: 'Email marketing', status: 'Contacted', followUpDate: addDays(t, -5) },
  { name: 'Kabir Singh', company: 'UrbanNest Realty', email: 'kabir@urbannest.in', service: 'Lead-gen landing pages', status: 'New', followUpDate: addDays(t, 10) },
];

await connectDb();
if (process.argv.includes('--reset')) {
  await Customer.deleteMany({});
  await Activity.deleteMany({});
}
for (const c of SAMPLE) {
  const exists = await Customer.findOne({ email: c.email });
  if (!exists) await createCustomer(c, 'web');
}
const done = await Customer.findOne({ email: 'ananya@nilgiritea.com' });
if (done && !done.followUpDone) await updateCustomer({ id: String(done._id) }, { followUpDone: true }, 'web');
console.log(`Seeded. ${await Customer.countDocuments()} customers in the database.`);
await mongoose.disconnect();
