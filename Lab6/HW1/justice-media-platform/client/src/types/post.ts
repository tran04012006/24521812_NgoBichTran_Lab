import type { UploadedMedia } from "./upload";

export type MediaType = "image" | "video" | null;

export interface Post {
  _id: string;

  authorId: string;
  authorName: string;
  authorAvatar: string;

  content: string;

  mediaUrl: string;
  mediaPublicId: string;
  mediaType: MediaType;

  likes: string[];

  createdAt: string;
  updatedAt: string;

  __v?: number;
}

export interface OptimisticPost extends Post {
  isPending: true;
}

export interface OptimisticPostInput {
  content: string;
  file: File | null;
}

export interface PostsResponse {
  success: boolean;
  data: Post[];
}

export interface SinglePostResponse {
  success: boolean;
  data: Post;
}

export type CreatePostInput = {
  content: string;
} & Partial<UploadedMedia>;

export interface CreatePostResponse {
  success: boolean;
  message: string;
  data: Post;
}

export interface ToggleLikeResponse {
  success: boolean;
  message: string;
  liked: boolean;
  likesCount: number;
  data: Post;
}

export interface PostEvent {
  postId: string;
}

export interface ApiError {
  success: false;
  message: string;
}
