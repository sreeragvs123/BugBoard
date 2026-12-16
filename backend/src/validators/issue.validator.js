import { z } from 'zod';
import { ISSUE_TYPES, ISSUE_PRIORITIES, ISSUE_STATUSES } from '../utils/constants.js';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');
const title = z.string().trim().min(3, 'Title must be at least 3 characters').max(120);
const description = z.string().trim().max(2000);
const dueDate = z.union([z.null(), z.coerce.date()]);

export const createIssueSchema = z.object({
  body: z.object({
    title,
    description: description.optional(),
    type: z.enum(ISSUE_TYPES).optional(),
    priority: z.enum(ISSUE_PRIORITIES).optional(),
    status: z.enum(ISSUE_STATUSES).optional(),
    assignee: z.union([z.null(), objectId]).optional(),
    dueDate: dueDate.optional(),
  }),
});

export const updateIssueSchema = z.object({
  body: z
    .object({
      title: title.optional(),
      description: description.optional(),
      type: z.enum(ISSUE_TYPES).optional(),
      priority: z.enum(ISSUE_PRIORITIES).optional(),
      status: z.enum(ISSUE_STATUSES).optional(),
      assignee: z.union([z.null(), objectId]).optional(),
      dueDate: dueDate.optional(),
    })
    .refine((b) => Object.keys(b).length > 0, 'Provide at least one field to update'),
});

export const listIssuesSchema = z.object({
  query: z.object({
    status: z.enum(ISSUE_STATUSES).optional(),
    priority: z.enum(ISSUE_PRIORITIES).optional(),
    type: z.enum(ISSUE_TYPES).optional(),
    assignee: z.union([z.literal('me'), z.literal('unassigned'), objectId]).optional(),
    q: z.string().trim().max(100).optional(),
    sort: z.enum(['newest', 'oldest', 'updated']).default('newest'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
});