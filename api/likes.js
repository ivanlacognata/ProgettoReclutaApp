import * as SecureStore from "expo-secure-store";
import { api } from "./client";

export async function getLikesCountApi(postId) {
  const res = await api.get(`/likes/${postId}/count`);
  return res.data.likes;
}

export async function getMyLikeApi(postId) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) return false;

  const res = await api.get(`/likes/${postId}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data.liked;
}

export async function likePostApi(postId) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  await api.post(
    "/likes",
    { post_id: postId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

export async function unlikePostApi(postId) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  await api.delete(`/likes/${postId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function getMyLikesApi(userId) {
  const res = await api.get(`/likes/user/${userId}`);
  return res.data.items;
}

export async function getLikesForPostApi(postId) {
  const res = await api.get(`/likes/post/${postId}`);
  return res.data.items;
}

