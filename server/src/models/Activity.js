import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', index: true },
    customerName: { type: String, default: '' },
    type: {
      type: String,
      enum: ['created', 'updated', 'status_changed', 'follow_up_scheduled', 'follow_up_completed', 'deleted'],
      required: true,
    },
    message: { type: String, required: true },
    source: { type: String, enum: ['web', 'claude'], default: 'web' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activitySchema.set('toJSON', {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

export const Activity = mongoose.models.Activity || mongoose.model('Activity', activitySchema);
