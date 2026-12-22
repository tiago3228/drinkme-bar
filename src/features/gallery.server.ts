import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { parseGallerySettings, type PublicGalleryItem } from "./gallery.shared";
import { signPublicImage } from "./public-media";

// `client` must read as the public visitor: its RLS lookup is what authorizes each photo before the
// privileged signer is used.
export async function loadPublicGallery(
  client: SupabaseClient<Database>,
  gallerySetting: unknown,
): Promise<PublicGalleryItem[]> {
  const gallerySettings = parseGallerySettings(gallerySetting);
  if (!gallerySettings.length) return [];
  const { data: galleryResources, error } = await client
    .from("resources")
    .select("id,path,mime_type,is_public")
    .in(
      "id",
      gallerySettings.map((item) => item.resource_id),
    )
    .eq("is_public", true)
    .eq("category", "Galeria pública");
  if (error) throw new Error("Não foi possível carregar as fotos da Galeria.");
  const resourceMap = new Map((galleryResources ?? []).map((resource) => [resource.id, resource]));
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return (
    await Promise.all(
      gallerySettings.map(async (item) => {
        const resource = resourceMap.get(item.resource_id);
        const imageUrl = await signPublicImage(resource ?? null, async (path, expiresIn) => {
          const signed = await supabaseAdmin.storage
            .from("course-media")
            .createSignedUrl(path, expiresIn);
          return signed.data?.signedUrl;
        });
        return imageUrl ? { ...item, imageUrl } : null;
      }),
    )
  ).filter((item): item is PublicGalleryItem => item !== null);
}
