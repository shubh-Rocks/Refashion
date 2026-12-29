import z from "zod";

export const startConversationSchema = z.object({
  receiverId: z.string().min(1, "RecieverId is required"),
  itemId: z.string().optional(),
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(2000, "Message too long"),
});
