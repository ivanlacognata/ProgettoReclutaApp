import * as SecureStore from "expo-secure-store";
import { api } from "./client";

export async function getPostsApi() {
  const response = await api.get("/posts");
  return response.data.items;
}

export async function createPostApi(content) {
  // 1) prendi token
  const token = await SecureStore.getItemAsync("token");
  if (!token) {
    throw new Error("NOT_AUTHENTICATED");
  }

  // 2) richiesta protetta con Authorization
  const response = await api.post(
    "/posts",
    { content },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data.post; // {id, user_id, content, created_at}
}

export async function getMyPostsApi(userId) {
  const res = await api.get(`/posts?user_id=${userId}`);
  return res.data.items;
}

export async function getPostByIdApi(postId) {
  const res = await api.get(`/posts/${postId}`);
  return res.data;
}

export async function updatePostApi(postId, content) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  const res = await api.patch(
    `/posts/${postId}`,
    { content },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data.post;
}

export async function deletePostApi(postId) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  const res = await api.delete(`/posts/${postId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data;
}
