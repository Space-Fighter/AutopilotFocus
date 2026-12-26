/** What we send about a page. Same shape as PageData in ai-service/src/ai_service/schemas.py. */
export type PageData = {
  url: string;
  title: string;
  meta_description: string;
  headings: string[];
  text_excerpt: string;
  youtube: { video_id: string; channel: string; tags: string[]; category: string; description: string } | null;
};

const PRIVATE_HOSTS = /(^|\.)(paypal\.com|stripe\.com|razorpay\.com|paytm\.com|phonepe\.com|wise\.com|venmo\.com|cash\.app|chase\.com|bankofamerica\.com|wellsfargo\.com|citi\.com|hsbc\.com|hdfcbank\.com|icicibank\.com|axisbank\.com|onlinesbi\.sbi)$/;
const PRIVATE_WORDS = /(^|[./_-])(bank|netbanking|banking|checkout|payment|payments|billing|pay)([./_-]|$)/;

/** Pages that are never sent anywhere, judged by address alone (spec §8). Local pages include your own notebook. */
export function isPrivateAddress(pageUrl: string): boolean {
  const { hostname, pathname } = new URL(pageUrl);
  return PRIVATE_HOSTS.test(hostname) || PRIVATE_WORDS.test(hostname + pathname.toLowerCase())
    || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[)/.test(hostname) || /\.(localhost|local|test)$/.test(hostname);
}

/**
 * Reads the page. Returns "private" if it shows a password or card field (spec §8), and null if the page changed
 * while it was being read.
 * Runs inside the web page, so it can't use anything from this file.
 */
export async function readPage(): Promise<PageData | "private" | null> {
  const meta = (name: string) => document.querySelector<HTMLMetaElement>(`meta[name="${name}"], meta[property="${name}"], meta[itemprop="${name}"]`)?.content.trim() ?? "";
  const text = (selector: string) => document.querySelector<HTMLElement>(selector)?.innerText?.trim() ?? "";
  const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

  const fields = document.querySelectorAll('input[type="password"], input[autocomplete^="cc-"], input[name*="cardnumber" i]');
  // Many sites keep such a field in the page without showing it: transparent, tiny, or outside the page.
  const shown = (field: Element) => {
    const { width, height, right, bottom } = field.getBoundingClientRect();
    return field.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      && width > 2 && height > 2 && right + scrollX > 0 && bottom + scrollY > 0;
  };
  if ([...fields].some(shown)) return "private";

  const url = location.href;
  const path = location.pathname.split("/");
  const onYouTube = /(^|\.)youtube\.com$/.test(location.hostname);
  const videoId = !onYouTube ? null : path[1] === "shorts" ? path[2] : location.pathname === "/watch" ? new URLSearchParams(location.search).get("v") : null;

  if (videoId && path[1] !== "shorts") {
    // YouTube changes the address first and fills in the new video a moment later.
    const ready = () => document.querySelector(`ytd-watch-flexy[video-id="${CSS.escape(videoId)}"]`) && text("ytd-watch-metadata h1") && text("ytd-watch-metadata #channel-name a");
    for (let i = 0; i < 25 && !ready(); i++) await new Promise(r => setTimeout(r, 200));
  }

  const page: PageData = {
    url,
    title: tidy(document.title.replace(/^\(\d+\)\s*/, "")), // "(5) Inbox" -> "Inbox"
    meta_description: "", headings: [], text_excerpt: "", youtube: null,
  };
  if (videoId) {
    page.title = tidy(text("ytd-watch-metadata h1")) || page.title;
    // Tags and category are only written for the first video of a visit, so make sure they are this one's.
    const own = meta("identifier") === videoId || meta("videoId") === videoId;
    page.youtube = {
      video_id: videoId,
      channel: tidy(text("ytd-watch-metadata #channel-name a")),
      tags: own ? meta("keywords").split(",").map(tidy).filter(Boolean).slice(0, 15) : [],
      category: own ? meta("genre") : "",
      description: tidy(text("ytd-watch-metadata #description-inline-expander")).slice(0, 500),
    };
  } else {
    page.meta_description = onYouTube ? "" : tidy(meta("description") || meta("og:description")).slice(0, 500);
    page.headings = [...document.querySelectorAll<HTMLElement>("h1, h2, h3")].map(h => tidy(h.innerText ?? "")).filter(Boolean).slice(0, 10);
    page.text_excerpt = tidy((document.querySelector<HTMLElement>("main, article, [role=main]") ?? document.body)?.innerText ?? "").slice(0, 1500);
  }
  return location.href === url ? page : null;
}
