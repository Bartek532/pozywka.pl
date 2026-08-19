"use server";

import { env } from "env/server";

import { subscriberSchema } from "../utils/validation/schema";

export const subscribeToNewsletter = async (name: string, email: string) => {
  const parsed = subscriberSchema.safeParse({ name, email });

  if (!parsed.success) {
    throw new Error("Invalid subscriber data");
  }

  await fetch("https://connect.mailerlite.com/api/subscribers", {
    method: "POST",
    body: JSON.stringify({
      fields: { name: parsed.data.name },
      email: parsed.data.email,
      groups: [env.MAILER_LITE_GROUP_ID],
    }),
    headers: {
      Authorization: "Bearer " + env.MAILER_LITE_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
};
