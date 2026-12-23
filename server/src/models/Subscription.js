import mongoose from 'mongoose';

export const CYCLES = ['weekly', 'monthly', 'yearly'];
export const CATEGORIES = ['Entertainment', 'Software', 'Utilities', 'Health', 'Education', 'Other'];

const schema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: [60, 'Name is too long'] },
    amount: { type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be above 0'] },
    cycle: { type: String, required: [true, 'Billing cycle is required'], enum: CYCLES },
    category: { type: String, enum: CATEGORIES, default: 'Other' },
    // The first known renewal date. Later dates are calculated from it.
    startDate: { type: Date, required: [true, 'Renewal date is required'] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Subscription', schema);
