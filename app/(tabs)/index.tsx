import { Ionicons } from "@expo/vector-icons";
import { Stack, router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";

import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import Markdown from "react-native-markdown-display";

import { getCommentsCountApi } from "../../api/comments";
import {
  getLikesCountApi,
  getMyLikeApi,
  likePostApi,
  unlikePostApi,
} from "../../api/likes";
import {
  createPostApi,
  deletePostApi,
  getPostsApi,
  updatePostApi,
} from "../../api/posts";
import { getMeApi } from "../../api/users";
import { colors, radius, spacing } from "../../theme";

import ConfirmDialog from "../../components/ui-kit/confirmDialog";

/* ===============================
   TYPES
   =============================== */
type Post = {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  users?: { username: string };
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
};

type Me = { id: string };

export default function Feed() {
  /* ===============================
     STATE
     =============================== */
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);

  const [hasToken, setHasToken] = useState(false);
  const [me, setMe] = useState<Me | null>(null);

  // edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  // delete 
  const [showDelete, setShowDelete] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  /* ===============================
     LOAD POSTS
     =============================== */
  const loadPosts = async () => {
    const token = await SecureStore.getItemAsync("token");
    const data = await getPostsApi();

    const enriched = await Promise.all(
      data.map(async (post: any) => ({
        ...post,
        likesCount: await getLikesCountApi(post.id),
        likedByMe: token ? await getMyLikeApi(post.id) : false,
        commentsCount: await getCommentsCountApi(post.id),
      }))
    );

    setPosts(enriched);
  };

  /* ===============================
     LOAD ME
     =============================== */
  useEffect(() => {
    const loadMe = async () => {
      const token = await SecureStore.getItemAsync("token");
      if (token) setMe(await getMeApi());
    };
    loadMe();
  }, []);

  /* ===============================
     SYNC
     =============================== */
  useFocusEffect(
    useCallback(() => {
      const sync = async () => {
        setLoading(true);
        const token = await SecureStore.getItemAsync("token");
        setHasToken(!!token);
        await loadPosts();
        setLoading(false);
      };
      sync();
    }, [])
  );

  /* ===============================
     CREATE POST
     =============================== */
  const handleCreatePost = async () => {
    if (!content.trim()) return;

    setPosting(true);
    await createPostApi(content.trim());
    setContent("");
    await loadPosts();
    setPosting(false);
  };

  /* ===============================
     LIKE
     =============================== */
  const toggleLike = async (post: Post) => {
    const token = await SecureStore.getItemAsync("token");
    if (!token) return;

    if (post.likedByMe) {
      await unlikePostApi(post.id);
      post.likesCount--;
    } else {
      await likePostApi(post.id);
      post.likesCount++;
    }

    post.likedByMe = !post.likedByMe;
    setPosts([...posts]);
  };

  /* ===============================
     LOADING
     =============================== */
  if (loading || !posts) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.bg,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  /* ===============================
     RENDER
     =============================== */
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={{ paddingBottom: spacing.lg }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: spacing.lg }}>
            <Text
              style={{
                color: colors.text,
                fontSize: 22,
                fontWeight: "bold",
                marginTop: spacing.lg * 2,
                marginBottom: spacing.lg * 2,
              }}
            >
              Home
            </Text>

            {/* CREATE POST */}
            {hasToken ? (
              <>
                <TextInput
                  placeholder="Cosa stai pensando?"
                  placeholderTextColor={colors.textMuted}
                  value={content}
                  onChangeText={setContent}
                  editable={!posting}
                  style={{
                    backgroundColor: colors.surface,
                    color: colors.text,
                    padding: spacing.md,
                    borderRadius: radius.md,
                    marginBottom: spacing.sm,
                  }}
                />

                <Pressable
                  onPress={handleCreatePost}
                  disabled={posting}
                  style={{
                    backgroundColor: colors.primary,
                    padding: spacing.sm,
                    borderRadius: radius.md,
                    marginBottom: spacing.lg,
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      textAlign: "center",
                      fontWeight: "600",
                    }}
                  >
                    {posting ? "Pubblico..." : "Pubblica"}
                  </Text>
                </Pressable>
              </>
            ) : (
              <Text
                style={{
                  color: colors.textMuted,
                  marginBottom: spacing.lg,
                }}
              >
                Stai esplorando come ospite
              </Text>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={{
              padding: spacing.lg,
              borderBottomWidth: 1,
              borderColor: colors.border,
            }}
          >
            {/* USER */}
            <Pressable
              onPress={() =>
                item.user_id === me?.id
                  ? router.push("/profile")
                  : router.push({
                      pathname: "/users/[userId]",
                      params: { userId: item.user_id },
                    })
              }
            >
              <Text style={{ color: colors.text, fontWeight: "bold" }}>
                @{item.users?.username}
              </Text>
            </Pressable>

            {/* CONTENT / EDIT */}
            {editingId === item.id ? (
              <>
                <TextInput
                  value={editText}
                  onChangeText={setEditText}
                  style={{
                    backgroundColor: colors.surface,
                    color: colors.text,
                    padding: spacing.sm,
                    borderRadius: radius.md,
                    marginVertical: spacing.sm,
                  }}
                />

                <Pressable
                  onPress={async () => {
                    await updatePostApi(item.id, editText);
                    setEditingId(null);
                    await loadPosts();
                  }}
                >
                  <Text
                    style={{
                      color: colors.primary,
                      fontWeight: "600",
                    }}
                  >
                    Salva
                  </Text>
                </Pressable>
              </>
            ) : (
              <Markdown
                style={{
                  body: {
                    color: colors.text,
                    fontSize: 16,
                    lineHeight: 22,
                    marginVertical: spacing.sm,
                  },
                  strong: { fontWeight: "700" },
                  em: { fontStyle: "italic" },
                  link: { color: colors.primary },
                }}
              >
                {item.content}
              </Markdown>
            )}

            {/* EDIT / DELETE */}
            {item.user_id === me?.id && editingId !== item.id && (
              <View
                style={{
                  flexDirection: "row",
                  gap: spacing.lg,
                  marginBottom: spacing.sm,
                }}
              >
                <Pressable
                  onPress={() => {
                    setEditingId(item.id);
                    setEditText(item.content);
                  }}
                >
                  <Ionicons
                    name="create-outline"
                    size={20}
                    color={colors.primary}
                  />
                </Pressable>

                <Pressable
                  onPress={() => {
                    setPostToDelete(item.id);
                    setShowDelete(true);
                  }}
                >
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color={colors.danger}
                  />
                </Pressable>
              </View>
            )}

            {/* LIKE E COMMENTI */}
            <View style={{ flexDirection: "row", gap: spacing.lg }}>
              <Pressable
                onPress={() => toggleLike(item)}
                style={{ flexDirection: "row", gap: 6 }}
              >
                <Ionicons
                  name={item.likedByMe ? "heart" : "heart-outline"}
                  size={20}
                  color={
                    item.likedByMe ? colors.danger : colors.textMuted
                  }
                />
                <Text style={{ color: colors.textMuted }}>
                  {item.likesCount}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/comments/[postId]",
                    params: { postId: item.id },
                  })
                }
                style={{ flexDirection: "row", gap: 6 }}
              >
                <Ionicons
                  name="chatbubble-outline"
                  size={20}
                  color={colors.textMuted}
                />
                <Text style={{ color: colors.textMuted }}>
                  {item.commentsCount}
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      {/* DELETE CONFIRM */}
      <ConfirmDialog
        visible={showDelete}
        title="Elimina post"
        message="Sei sicuro di voler eliminare questo post?"
        confirmLabel="Elimina"
        danger
        onCancel={() => {
          setShowDelete(false);
          setPostToDelete(null);
        }}
        onConfirm={async () => {
          if (!postToDelete) return;
          await deletePostApi(postToDelete);
          setShowDelete(false);
          setPostToDelete(null);
          await loadPosts();
        }}
      />
    </>
  );
}
