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
}

export interface PostsResponse {
  success: boolean;
  data: Post[];
}

export interface ToggleLikeResponse {
  success: boolean;
  message: string;
  liked: boolean;
  likesCount: number;
  data: Post;
}

export interface ApiError {
  success: false;
  message: string;
}
