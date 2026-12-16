import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Invalid email address');

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(50),
    email,
    password: z.string().min(8, 'Password must be at least 8 characters').max(100),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email,
    password: z.string().min(1, 'Password is required'),
  }),
});