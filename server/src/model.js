import mongoose from 'mongoose';

export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 100 },
  role: { type: String, required: [true, 'Role is required'], trim: true, maxlength: 100 },
  status: { type: String, enum: STATUSES, default: 'Applied' },
  deadline: { type: Date },
  notes: { type: String, trim: true, maxlength: 500 }
}, { timestamps: true });

export default mongoose.model('Application', schema);
