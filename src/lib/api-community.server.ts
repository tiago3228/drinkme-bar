import { CommunityError } from "@/features/community.server";

import { apiError } from "./api-route";

// Community rules answer the phone with their own status and message; anything else stays a 500.
export async function communityCall<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof CommunityError && error.status < 500)
      throw apiError(error.status, error.message);
    throw error;
  }
}
