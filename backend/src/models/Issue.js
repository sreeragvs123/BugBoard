import mongoose from 'mongoose';
import { ISSUE_TYPES, ISSUE_PRIORITIES, ISSUE_STATUSES } from '../utils/constants.js';

const issueSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    type: { type: String, enum: ISSUE_TYPES, default: 'bug' },
    priority: { type: String, enum: ISSUE_PRIORITIES, default: 'medium' },
    status: { type: String, enum: ISSUE_STATUSES, default: 'todo' },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

issueSchema.index({ project: 1, status: 1 });

export default mongoose.model('Issue', issueSchema);