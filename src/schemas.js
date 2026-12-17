import { z } from 'zod';
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
export const songSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  artist: z.string().trim().min(1, 'Artist is required'),
  album: z.string().trim().optional(),
  genre: z.string().trim().min(1, 'Genre is required'),
  year: z.string().trim().regex(/^\d{4}$/, 'Enter a 4-digit year'),
});
// Turns a failed Zod result into { fieldName: message }
export function getErrors(result) {
  const out = {};
  result.error.issues.forEach((i) => { if (!out[i.path[0]]) out[i.path[0]] = i.message; });
  return out;
}
