import { z } from "zod";

export const subscriberSchema = z.object({
  name: z.string().trim().min(1, "Imię jest wymagane.").max(100, "Imię jest zbyt długie."),
  email: z
    .string()
    .trim()
    .min(1, "Email jest wymagany.")
    .max(254, "Email jest zbyt długi.")
    .email("Wprowadź poprawny email."),
});
