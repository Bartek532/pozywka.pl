import dayjs from "dayjs";

import { supabase } from "lib/supabase";

import { InstagramPost } from "../utils/validation/types";
import {
  getApiErrorMessage,
  isInstagramPost,
  isLongLivedAccessTokenResponse,
  isTokens,
  isUserMedia,
} from "../utils/validation/validator";

const access = {
  token: "",
  expires: "",
};

const refreshToken = async (token: string) => {
  const response = await fetch(
    `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`,
    {
      method: "GET",
      next: {
        revalidate: 60 * 60,
      },
    },
  );

  const data: unknown = await response.json();

  if (!isLongLivedAccessTokenResponse(data)) {
    throw new Error(`Invalid token response! ${getApiErrorMessage(data)}`);
  }

  return data.access_token;
};

const saveToken = async (token: string) => {
  const { data, error } = await supabase
    .from("tokens")
    .update({ token })
    .eq("name", "instagram_access_token")
    .select("token");

  if (error || !data?.length) {
    throw new Error(error?.message ?? "No rows updated, check the table's row-level security.");
  }
};

const getLongLivedToken = async () => {
  if (dayjs().isBefore(dayjs(access.expires))) {
    return access.token;
  }

  const { data: tokens, error } = await supabase
    .from("tokens")
    .select("token")
    .eq("name", "instagram_access_token");

  if (!isTokens(tokens) || !tokens[0]) {
    throw new Error(`No token found! ${error?.message ?? ""}`);
  }

  const storedToken = tokens[0].token;
  let token = storedToken;

  try {
    token = await refreshToken(storedToken);
  } catch (e) {
    console.error("[instagram] Token refresh failed, using the stored token:", e);
  }

  if (token !== storedToken) {
    try {
      await saveToken(token);
    } catch (e) {
      console.error("[instagram] Saving the refreshed token failed:", e);
    }
  }

  return token;
};

export const fetchMyLastInstagramPosts = async () => {
  const token = await getLongLivedToken();

  const response = await fetch(
    `https://graph.instagram.com/me?fields=id,media&access_token=${token}`,
    {
      method: "GET",
      next: {
        revalidate: 60 * 60,
      },
    },
  );

  const data: unknown = await response.json();

  if (!isUserMedia(data)) {
    throw new Error(`Invalid user media response! ${getApiErrorMessage(data)}`);
  }

  const posts = await Promise.all(
    data.media.data.map(async ({ id }) => {
      const response = await fetch(
        `https://graph.instagram.com/${id}?fields=id,media_url,media_type,username,caption,permalink&access_token=${token}`,
        {
          method: "GET",
          next: {
            revalidate: 60 * 60,
          },
        },
      );

      const post: unknown = await response.json();

      if (!isInstagramPost(post)) {
        console.error(`[instagram] Skipping post ${id}: ${getApiErrorMessage(post)}`);
        return null;
      }

      if (post.media_type === "IMAGE" || post.media_type === "CAROUSEL_ALBUM") {
        return post;
      }

      return null;
    }),
  );

  return posts.filter((p): p is InstagramPost => !!p).slice(0, 5);
};
