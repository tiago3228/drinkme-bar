// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface GetCourseOverviewOutput {
  id: string;
  title: string;
  description: string;
  price: number;
  coverUrl: string | null;
  modules: {
    id: string;
    title: string;
    description: string;
    position: number;
  }[];
}
/** The published training shown to everyone, with its modules in order. */
export function getCourseOverview(): Promise<GetCourseOverviewOutput> {
  return api.get<GetCourseOverviewOutput>(`/api/public/course`);
}
