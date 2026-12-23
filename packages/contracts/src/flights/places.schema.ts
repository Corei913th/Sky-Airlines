import { z } from 'zod';

export const placesSchema = z.object({
  query: z.string().trim().min(2, 'twoCharacters').max(50),
});

export type SearchPlacesDto = z.infer<typeof placesSchema>;
