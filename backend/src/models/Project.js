import mongoose from 'mongoose';
import { MEMBER_ROLES } from '../utils/constants.js';

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: MEMBER_ROLES, default: 'member' },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    members: { type: [memberSchema], default: [] },
  },
  { timestamps: true }
);

projectSchema.index({ 'members.user': 1 });

export default mongoose.model('Project', projectSchema);