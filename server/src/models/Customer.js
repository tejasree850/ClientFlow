import mongoose from 'mongoose';

export const STATUSES = ['New', 'Contacted', 'Interested', 'Converted', 'Not Interested'];

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 200 },
    phone: { type: String, trim: true, default: '', maxlength: 40 },
    company: { type: String, trim: true, default: '', maxlength: 160 },
    service: { type: String, trim: true, default: '', maxlength: 200 },
    status: { type: String, enum: STATUSES, default: 'New', index: true },
    // Stored as YYYY-MM-DD so "due today" never shifts with timezones
    followUpDate: { type: String, default: null, index: true },
    followUpDone: { type: Boolean, default: false },
    followUpCompletedAt: { type: Date, default: null },
    notes: { type: String, default: '', maxlength: 5000 },
    source: { type: String, enum: ['web', 'claude'], default: 'web' },
  },
  { timestamps: true }
);

customerSchema.set('toJSON', {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

export const Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema);
