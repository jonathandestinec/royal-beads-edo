/**
 * Single source of truth for business details and external links.
 * Everything here is public information. Never put API keys or tokens in this file.
 */

export const site = {
  /** Brand name. Always shown with the client's real name. */
  brand: "Taoué",
  name: "Royal Beads Edo",
  owner: "Ella Ozera",
  tagline: "Coral beads and traditional attire from Benin City",
  description:
    "Taoué by Royal Beads Edo makes and sells coral bead sets and traditional attire for Edo weddings, chieftaincy, festivals and celebrations, from the Oba Market area of Benin City. We ship to the UK, US and beyond.",
  location: {
    area: "Oba Market area",
    city: "Benin City",
    state: "Edo State",
    country: "Nigeria",
  },
  hours: "Monday to Saturday, 9am to 6pm",
  shipping: "We ship abroad",
  /** Custom sets usually take 2 to 3 weeks. Only the workshop confirms a ready date. */
  customSetLeadTime: "2 to 3 weeks",
} as const;

/**
 * The share image (src/app/opengraph-image.tsx). Pages that set their own Open Graph or Twitter
 * metadata list it again, because a page's openGraph replaces the site-wide one.
 */
export const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Taoué by Royal Beads Edo: Coral beads and traditional attire from Benin City",
};

/**
 * Optional background music. Put a licence-free track in public/audio/ and set its path here
 * (for example "/audio/afro-jazz.mp3") to show the play button. Empty hides it.
 */
export const MUSIC_SRC = "";

/**
 * Taoué Assistant chatbot (Botpress webchat). Both scripts come from the Botpress embed code.
 * These are public embed URLs, not secrets. Empty values hide the chat bubble.
 */
export const CHAT_INJECT_SRC = "https://cdn.botpress.cloud/webchat/v5.0/inject.js";
export const CHAT_CONFIG_SRC = "https://files.bpcontent.cloud/2026/11/24/14/20261124142712-I5MLIQE7.js";

/** Where the signed-in dashboard reads enquiries from (src/app/api/enquiries/route.ts). */
export const DASHBOARD_FEED = "/api/enquiries";

/** How often the open dashboard checks for new enquiries, in seconds. */
export const DASHBOARD_REFRESH_SECONDS = 60;
