// The only external players a lesson may embed; anything else is treated as having no video.
export function embedUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return "";
    if (["www.youtube.com", "youtube.com"].includes(u.hostname)) {
      const id = u.searchParams.get("v");
      if (id && /^[\w-]{11}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    if (u.hostname === "youtu.be" && /^[\w-]{11}$/.test(u.pathname.slice(1)))
      return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (["vimeo.com", "www.vimeo.com"].includes(u.hostname) && /^\/\d+$/.test(u.pathname))
      return `https://player.vimeo.com/video${u.pathname}`;
  } catch {
    return "";
  }
  return "";
}
