import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAppLinks",
        summary: "Website addresses the app hands to sign-up and password reset emails.",
        public: true,
        output: z.object({ siteUrl: z.string(), resetPasswordUrl: z.string() }),
        handler: ({ request }) => {
          const site = (process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin).replace(
            /\/$/,
            "",
          );
          return { siteUrl: site, resetPasswordUrl: `${site}/reset-password` };
        },
      }),
    ),
  },
});
