import { z } from 'zod';

const name = z.string().trim().min(2, 'Name must be at least 2 characters').max(80);
const description = z.string().trim().max(500);

export const createProjectSchema = z.object({
  body: z.object({
    name,
    description: description.optional(),
  }),
});

export const updateProjectSchema = z.object({
  body: z
    .object({
      name: name.optional(),
      description: description.optional(),
    })
    .refine((b) => Object.keys(b).length > 0, 'Provide at least one field to update'),
});

export const addMemberSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email('Invalid email address'),
  }),
});