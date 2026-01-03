import * as SecureStore from "expo-secure-store";
import { api } from "./client";

export async function getMeApi() {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  const res = await api.get("/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data.user;
}

export async function updateMeApi(userId, payload) {
  const token = await SecureStore.getItemAsync("token");
  if (!token) throw new Error("NOT_AUTHENTICATED");

  const res = await api.patch(`/users/${userId}`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data.user;
}

export async function getUserByIdApi(userId) {
  const res = await api.get(`/users/${userId}`);
  return res.data;
}
