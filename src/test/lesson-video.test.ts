import { describe, expect, it } from "vitest";

import { embedUrl } from "@/features/lesson-video";

describe("lesson video players", () => {
  it("accepts YouTube and Vimeo lesson links", () => {
    expect(embedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(embedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(embedUrl("https://vimeo.com/123456")).toBe("https://player.vimeo.com/video/123456");
  });
  it("refuses any other address", () => {
    expect(embedUrl("https://example.com/watch?v=dQw4w9WgXcQ")).toBe("");
    expect(embedUrl("http://youtu.be/dQw4w9WgXcQ")).toBe("");
    expect(embedUrl("javascript:alert(1)")).toBe("");
  });
});
