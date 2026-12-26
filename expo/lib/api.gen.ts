// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface AdminCloseReportInput {
  id: string;
}
export interface AdminCloseReportOutput {
  ok: boolean;
}
export function adminCloseReport(input: AdminCloseReportInput): Promise<AdminCloseReportOutput> {
  const { id, ...rest } = input;
  return api.delete<AdminCloseReportOutput>(`/api/public/admin/reports/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface AdminSetEnrollmentInput {
  userId: string;
  courseId: string;
  enrolled: boolean;
}
export interface AdminSetEnrollmentOutput {
  userId: string;
  enrolled: boolean;
}
/** Gives or removes one person's access to a training. */
export function adminSetEnrollment(input: AdminSetEnrollmentInput): Promise<AdminSetEnrollmentOutput> {
  return api.post<AdminSetEnrollmentOutput>(`/api/public/admin/enrollments`, input);
}

export interface AdminSetLessonPublishedInput {
  id: string;
  published: boolean;
}
export interface AdminSetLessonPublishedOutput {
  id: string;
  published: boolean;
}
export function adminSetLessonPublished(input: AdminSetLessonPublishedInput): Promise<AdminSetLessonPublishedOutput> {
  const { id, ...rest } = input;
  return api.patch<AdminSetLessonPublishedOutput>(`/api/public/admin/lessons/${encodeURIComponent(String(id))}`, rest);
}

export interface AdminUpdateCourseInput {
  id: string;
  title?: string;
  description?: string;
  price?: number;
  published?: boolean;
}
export interface AdminUpdateCourseOutput {
  id: string;
  title: string;
  description: string;
  price: number;
  published: boolean;
}
export function adminUpdateCourse(input: AdminUpdateCourseInput): Promise<AdminUpdateCourseOutput> {
  const { id, ...rest } = input;
  return api.patch<AdminUpdateCourseOutput>(`/api/public/admin/courses/${encodeURIComponent(String(id))}`, rest);
}

export interface BlockCommunityUserInput {
  userId: string;
}
export interface BlockCommunityUserOutput {
  ok: boolean;
}
/** Hides everything this person posts from the caller. */
export function blockCommunityUser(input: BlockCommunityUserInput): Promise<BlockCommunityUserOutput> {
  return api.post<BlockCommunityUserOutput>(`/api/public/community/blocks`, input);
}

export interface CreateCommunityCommentInput {
  id: string;
  body: string;
}
export interface CreateCommunityCommentOutput {
  ok: boolean;
}
export function createCommunityComment(input: CreateCommunityCommentInput): Promise<CreateCommunityCommentOutput> {
  const { id, ...rest } = input;
  return api.post<CreateCommunityCommentOutput>(`/api/public/community/posts/${encodeURIComponent(String(id))}/comments`, rest);
}

export interface CreateCommunityPostInput {
  body: string;
}
export interface CreateCommunityPostOutput {
  ok: boolean;
}
export function createCommunityPost(input: CreateCommunityPostInput): Promise<CreateCommunityPostOutput> {
  return api.post<CreateCommunityPostOutput>(`/api/public/community`, input);
}

export interface DeleteCommunityCommentInput {
  id: string;
}
export interface DeleteCommunityCommentOutput {
  ok: boolean;
}
export function deleteCommunityComment(input: DeleteCommunityCommentInput): Promise<DeleteCommunityCommentOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteCommunityCommentOutput>(`/api/public/community/comments/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteCommunityPostInput {
  id: string;
}
export interface DeleteCommunityPostOutput {
  ok: boolean;
}
export function deleteCommunityPost(input: DeleteCommunityPostInput): Promise<DeleteCommunityPostOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteCommunityPostOutput>(`/api/public/community/posts/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteMyAccountOutput {
  deleted: boolean;
}
/** Permanently removes the caller's account, progress, posts and photos. */
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/me`);
}

export interface GetAdminOverviewOutput {
  course: {
    id: string;
    title: string;
    description: string;
    price: number;
    published: boolean;
  } | null;
  lessons: {
    id: string;
    title: string;
    moduleTitle: string;
    published: boolean;
  }[];
  people: {
    userId: string;
    name: string;
    enrolled: boolean;
  }[];
  reports: {
    id: string;
    kind: "post" | "comment" | "__unknown__";
    postId: string | null;
    commentId: string | null;
    text: string;
    reason: string;
    createdAt: string;
  }[];
}
/** What an administrator manages from the phone: training, people and reports. */
export function getAdminOverview(): Promise<GetAdminOverviewOutput> {
  return api.get<GetAdminOverviewOutput>(`/api/public/admin/overview`).then((data) => _knownEnums(data, {"props":{"reports":{"items":{"props":{"kind":{"enum":["post","comment"]}}}}}}) as GetAdminOverviewOutput);
}

export interface GetAppLinksOutput {
  siteUrl: string;
  resetPasswordUrl: string;
}
/** Website addresses the app hands to sign-up and password reset emails. */
export function getAppLinks(): Promise<GetAppLinksOutput> {
  return api.get<GetAppLinksOutput>(`/api/public/links`);
}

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

export interface GetGalleryOutput {
  photos: {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
  }[];
}
/** The public photo gallery, in the order set on the website. */
export function getGallery(): Promise<GetGalleryOutput> {
  return api.get<GetGalleryOutput>(`/api/public/gallery`);
}

export interface GetLessonVideoInput {
  id: string;
}
export interface GetLessonVideoOutput {
  kind: "file" | "page" | "none" | "__unknown__";
  url: string | null;
}
/** A one-hour address for the lesson's video file, or its external player page. */
export function getLessonVideo(input: GetLessonVideoInput): Promise<GetLessonVideoOutput> {
  const { id, ...rest } = input;
  return api.get<GetLessonVideoOutput>(`/api/public/lessons/${encodeURIComponent(String(id))}/video` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["file","page","none"]}}}) as GetLessonVideoOutput);
}

export interface GetMeOutput {
  userId: string;
  displayName: string;
  isAdmin: boolean;
  isMember: boolean;
}
/** The signed-in person's profile and what they may open. */
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`);
}

export interface GetMyTrainingOutput {
  id: string;
  title: string;
  description: string;
  coverUrl: string | null;
  hasAccess: boolean;
  modules: {
    id: string;
    title: string;
    description: string;
    position: number;
    lessons: {
      id: string;
      title: string;
      description: string;
      position: number;
      hasVideo: boolean;
      completed: boolean;
      materials: {
        id: string;
        name: string;
      }[];
    }[];
    materials: {
      id: string;
      name: string;
    }[];
  }[];
  materials: {
    id: string;
    name: string;
  }[];
}
/** The training with the caller's lessons, materials and progress. */
export function getMyTraining(): Promise<GetMyTrainingOutput> {
  return api.get<GetMyTrainingOutput>(`/api/public/training`);
}

export interface GetResourceLinkInput {
  id: string;
}
export interface GetResourceLinkOutput {
  name: string;
  url: string;
}
/** A ten-minute download address for a material the caller may open. */
export function getResourceLink(input: GetResourceLinkInput): Promise<GetResourceLinkOutput> {
  const { id, ...rest } = input;
  return api.get<GetResourceLinkOutput>(`/api/public/resources/${encodeURIComponent(String(id))}/link` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ListBlockedUsersOutput {
  people: {
    userId: string;
    name: string;
  }[];
}
export function listBlockedUsers(): Promise<ListBlockedUsersOutput> {
  return api.get<ListBlockedUsersOutput>(`/api/public/community/blocks`);
}

export interface ListCommunityPostsOutput {
  posts: {
    id: string;
    userId: string;
    author: string;
    body: string;
    createdAt: string;
    imageUrl: string | null;
    comments: {
      id: string;
      userId: string;
      author: string;
      body: string;
      createdAt: string;
    }[];
  }[];
}
/** The latest posts with their comments, without people the caller blocked. */
export function listCommunityPosts(): Promise<ListCommunityPostsOutput> {
  return api.get<ListCommunityPostsOutput>(`/api/public/community`);
}

export interface ReportCommunityContentInput {
  postId?: string;
  commentId?: string;
  reason?: string;
}
export interface ReportCommunityContentOutput {
  ok: boolean;
}
/** Records a report of one post or one comment for the administrators. */
export function reportCommunityContent(input: ReportCommunityContentInput = {}): Promise<ReportCommunityContentOutput> {
  return api.post<ReportCommunityContentOutput>(`/api/public/community/reports`, input);
}

export interface SetLessonProgressInput {
  id: string;
  completed: boolean;
}
export interface SetLessonProgressOutput {
  lessonId: string;
  completed: boolean;
}
export function setLessonProgress(input: SetLessonProgressInput): Promise<SetLessonProgressOutput> {
  const { id, ...rest } = input;
  return api.put<SetLessonProgressOutput>(`/api/public/lessons/${encodeURIComponent(String(id))}/progress`, rest);
}

export interface UnblockCommunityUserInput {
  userId: string;
}
export interface UnblockCommunityUserOutput {
  ok: boolean;
}
export function unblockCommunityUser(input: UnblockCommunityUserInput): Promise<UnblockCommunityUserOutput> {
  const { userId, ...rest } = input;
  return api.delete<UnblockCommunityUserOutput>(`/api/public/community/blocks/${encodeURIComponent(String(userId))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface UpdateMyProfileInput {
  displayName: string;
}
export interface UpdateMyProfileOutput {
  displayName: string;
}
export function updateMyProfile(input: UpdateMyProfileInput): Promise<UpdateMyProfileOutput> {
  return api.patch<UpdateMyProfileOutput>(`/api/public/me`, input);
}
