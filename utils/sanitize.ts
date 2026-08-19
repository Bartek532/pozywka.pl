import sanitizeHtml from "sanitize-html";

const HTTPS_IFRAME_HOSTS = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "open.spotify.com",
  "www.instagram.com",
  "instagram.com",
  "www.facebook.com",
  "facebook.com",
  "www.tiktok.com",
  "platform.twitter.com",
  "syndication.twitter.com",
];

export const sanitizeHtmlContent = (dirty: string) =>
  sanitizeHtml(dirty, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      "img",
      "iframe",
      "figure",
      "figcaption",
      "h1",
      "h2",
      "video",
      "audio",
      "source",
      "picture",
    ],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      "*": ["class", "id"],
      img: ["src", "srcset", "alt", "title", "width", "height", "loading", "class"],
      iframe: [
        "src",
        "width",
        "height",
        "allow",
        "allowfullscreen",
        "frameborder",
        "loading",
        "title",
        "class",
        "referrerpolicy",
      ],
      a: ["href", "name", "target", "rel", "class"],
      source: ["src", "type"],
      video: ["src", "controls", "width", "height", "poster"],
      audio: ["src", "controls"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedIframeHostnames: HTTPS_IFRAME_HOSTS,
    allowIframeRelativeUrls: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true),
    },
  });

export const sanitizeAcfValue = (value: unknown): unknown => {
  if (typeof value === "string") {
    return /<[a-z][\s\S]*>/i.test(value) ? sanitizeHtmlContent(value) : value;
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeAcfValue);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, nested]) => [
        key,
        sanitizeAcfValue(nested),
      ]),
    );
  }

  return value;
};
