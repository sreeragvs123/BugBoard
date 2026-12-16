import { z } from 'zod';

const body = z
  .string()
  .trim()
  .min(1, 'Comment body is required')
  .max(1000, 'Comment must be at most 1000 characters');

export const createCommentSchema = z.object({
  body: z.object({ body }),
});

export const updateCommentSchema = z.object({
  body: z.object({ body }),
});
