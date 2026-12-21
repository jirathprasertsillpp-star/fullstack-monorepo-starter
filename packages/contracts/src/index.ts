import { z } from "zod";

export const CreateItemSchema = z.object({
  title: z.string().trim().min(1, "กรุณาระบุชื่อรายการ").max(120),
  note: z.string().trim().max(500).optional(),
});

export const ItemSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  note: z.string().nullable(),
  createdAt: z.string(),
});

export type CreateItemInput = z.infer<typeof CreateItemSchema>;
export type Item = z.infer<typeof ItemSchema>;
