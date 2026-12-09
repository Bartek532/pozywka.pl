import { createHash, timingSafeEqual } from "crypto";

import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

import { env } from "env/server";
import { WORDPRESS_CACHE_TAG } from "lib/revalidate";

export const dynamic = "force-dynamic";

const json = (revalidated: boolean, status: number) =>
  NextResponse.json(
    { revalidated },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );

const secretsMatch = (provided: string, expected: string) => {
  const providedDigest = createHash("sha256").update(provided).digest();
  const expectedDigest = createHash("sha256").update(expected).digest();

  return timingSafeEqual(providedDigest, expectedDigest);
};

const readProvidedSecret = (request: Request) => {
  const headerSecret = request.headers.get("x-revalidate-secret")?.trim();
  if (headerSecret) {
    return headerSecret;
  }

  const authorization = request.headers.get("authorization")?.trim() ?? "";
  const bearerMatch = /^Bearer\s+(.+)$/i.exec(authorization);
  const bearerSecret = bearerMatch?.[1]?.trim();
  if (bearerSecret) {
    return bearerSecret;
  }

  const querySecret = new URL(request.url).searchParams.get("secret")?.trim();

  return querySecret ? querySecret : null;
};

export const POST = (request: Request) => {
  const secret = env.REVALIDATE_SECRET;

  if (!secret) {
    return json(false, 404);
  }

  const provided = readProvidedSecret(request);

  if (!provided || !secretsMatch(provided, secret)) {
    return json(false, 401);
  }

  revalidateTag(WORDPRESS_CACHE_TAG);
  revalidatePath("/", "layout");

  return json(true, 200);
};
