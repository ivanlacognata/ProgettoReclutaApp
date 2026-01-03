import * as SecureStore from "expo-secure-store";
import { api } from "./client";

export async function getCommentsApi(postId) {
  const res = await api.get("/comments", {
    params: { post_id: postId },
  });
  return res.data.items;
}

export async function createCommentApi(postId, content) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  const res = await api.post(
    "/comments",
    { post_id: postId, content },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data.comment;
}

export async function getCommentsCountApi(postId) {
  const res = await api.get("/comments", {
    params: { post_id: postId },
  });

  return res.data.total;
}

export async function getMyCommentsApi(userId) {
  const res = await api.get(`/comments/user/${userId}`);
  return res.data.items;
}


/* ===============================
   UPDATE COMMENT
   =============================== */
export async function updateCommentApi(commentId, content) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  const res = await api.patch(
    `/comments/${commentId}`,
    { content },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return res.data.comment;
}

/* ===============================
   DELETE COMMENT
   =============================== */
export async function deleteCommentApi(commentId) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  await api.delete(`/comments/${commentId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

