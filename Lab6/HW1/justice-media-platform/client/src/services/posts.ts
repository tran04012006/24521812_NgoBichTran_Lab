import { env } from "../config/env";

import { getIdToken } from "./auth";

import type {
  Post,
  PostsResponse,
  SinglePostResponse,
  CreatePostInput,
  CreatePostResponse,
  ToggleLikeResponse,
} from "../types/post";

const POSTS_URL = `${env.VITE_API_URL}/posts`;

async function getErrorMessage(
  response: Response
): Promise<string> {
  try {
    const result: unknown = await response.json();

    if (
      typeof result === "object" &&
      result !== null &&
      "message" in result &&
      typeof result.message === "string"
    ) {
      return result.message;
    }
  } catch {
    return "Unable to complete the request.";
  }

  return "Unable to complete the request.";
}

// ==========================================
// GET ALL POSTS
// ==========================================

export async function getPosts(
  signal?: AbortSignal
): Promise<Post[]> {
  const response = await fetch(POSTS_URL, {
    method: "GET",
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response)
    );
  }

  const result: PostsResponse =
    await response.json();

  return result.data;
}

// ==========================================
// GET ONE CHANGED POST
// ==========================================

export async function getPostById(
  postId: string,
  signal?: AbortSignal
): Promise<Post> {
  const response = await fetch(
    `${POSTS_URL}/${encodeURIComponent(postId)}`,
    {
      method: "GET",
      signal,
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response)
    );
  }

  const result: SinglePostResponse =
    await response.json();

  return result.data;
}

// ==========================================
// CREATE POST
// ==========================================

export async function createPost(
  input: CreatePostInput,
  signal?: AbortSignal
): Promise<Post> {
  const token = await getIdToken();

  const response = await fetch(POSTS_URL, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },

    body: JSON.stringify(input),

    signal,
  });

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response)
    );
  }

  const result: CreatePostResponse =
    await response.json();

  return result.data;
}

// ==========================================
// TOGGLE LIKE
// ==========================================

export async function toggleLike(
  postId: string,
  signal?: AbortSignal
): Promise<Post> {
  const token = await getIdToken();

  const response = await fetch(
    `${POSTS_URL}/${encodeURIComponent(postId)}/like`,
    {
      method: "PATCH",

      headers: {
        Authorization: `Bearer ${token}`,
      },

      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      await getErrorMessage(response)
    );
  }

  const result: ToggleLikeResponse =
    await response.json();

  return result.data;
}
