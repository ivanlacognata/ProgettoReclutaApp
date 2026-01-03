import { Ionicons } from "@expo/vector-icons";
import { Stack, router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import Markdown from "react-native-markdown-display";

import { api } from "../../api/client";
import {
  createCommentApi,
  getCommentsApi,
  getCommentsCountApi,
} from "../../api/comments";
import {
  getLikesCountApi,
  getMyLikeApi,
  likePostApi,
  unlikePostApi,
} from "../../api/likes";
import { getMeApi } from "../../api/users";
import { colors, radius, spacing } from "../../theme";

/* ===============================
   TYPES
   =============================== */
type UserRef = {
  id: string;
  username: string;
};

type Comment = {
  id: string;
  content: string;
  users?: UserRef;
};

type Post = {
  id: string;
  content: string;
  users?: UserRef;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
};

export default function CommentsScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [meId, setMeId] = useState<string | null>(null);

  /* ===============================
     LOAD ALL
     =============================== */
  const loadAll = async () => {
    const token = await SecureStore.getItemAsync("token");
    setHasToken(!!token);

    if (token) {
      const me = await getMeApi();
      setMeId(me.id);
    }

    const postRes = await api.get(`/posts/${postId}`);
    const postData = postRes.data;

    setPost({
      ...postData,
      likesCount: await getLikesCountApi(postId),
      likedByMe: token ? await getMyLikeApi(postId) : false,
      commentsCount: await getCommentsCountApi(postId),
    });

    setComments(await getCommentsApi(postId));
  };

  useEffect(() => {
    loadAll().finally(() => setLoading(false));
  }, []);

  /* ===============================
     LIKE
     =============================== */
  const toggleLike = async () => {
    if (!post) return;

    const token = await SecureStore.getItemAsync("token");
    if (!token) {
      router.push("/login");
      return;
    }

    post.likedByMe
      ? await unlikePostApi(post.id)
      : await likePostApi(post.id);

    await loadAll();
  };

  /* ===============================
     SEND COMMENT
     =============================== */
  const sendComment = async () => {
    if (!text.trim()) return;

    setPosting(true);
    await createCommentApi(postId, text.trim());
    setText("");
    await loadAll();
    setPosting(false);
  };

  /* ===============================
     LOADING
     =============================== */
  if (loading || !post) {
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

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        {/* HEADER */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingTop: 44,
            paddingBottom: spacing.lg,
            paddingHorizontal: spacing.lg,
            borderBottomWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Pressable onPress={() => router.back()}>
            <Ionicons
              name="arrow-back"
              size={24}
              color={colors.text}
            />
          </Pressable>

          <Text
            style={{
              color: colors.text,
              fontSize: 18,
              fontWeight: "bold",
              marginLeft: spacing.md,
            }}
          >
            Commenti
          </Text>
        </View>

        {/* POST */}
        <View
          style={{
            padding: spacing.lg,
            borderBottomWidth: 1,
            borderColor: colors.border,
          }}
        >
          {post.users?.id && (
            <Pressable
              onPress={() => {
                if (post.users!.id === meId) {
                  router.push("/profile");
                } else {
                  router.push({
                    pathname: "/users/[userId]",
                    params: { userId: post.users!.id },
                  });
                }
              }}
            >
              <Text style={{ color: colors.text, fontWeight: "bold" }}>
                @{post.users.username}
              </Text>
            </Pressable>
          )}

          {/* POST */}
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
            {post.content}
          </Markdown>

          <View style={{ flexDirection: "row", gap: spacing.lg }}>
            <Pressable
              onPress={toggleLike}
              style={{ flexDirection: "row", gap: 6 }}
            >
              <Ionicons
                name={post.likedByMe ? "heart" : "heart-outline"}
                size={20}
                color={
                  post.likedByMe
                    ? colors.danger
                    : colors.textMuted
                }
              />
              <Text style={{ color: colors.textMuted }}>
                {post.likesCount}
              </Text>
            </Pressable>

            <View style={{ flexDirection: "row", gap: 6 }}>
              <Ionicons
                name="chatbubble-outline"
                size={20}
                color={colors.textMuted}
              />
              <Text style={{ color: colors.textMuted }}>
                {post.commentsCount}
              </Text>
            </View>
          </View>
        </View>

        {/* COMPOSER */}
        {hasToken && (
          <View
            style={{
              flexDirection: "row",
              padding: spacing.lg,
              borderBottomWidth: 1,
              borderColor: colors.border,
            }}
          >
            <TextInput
              placeholder="Scrivi un commento..."
              placeholderTextColor={colors.textMuted}
              value={text}
              onChangeText={setText}
              style={{
                flex: 1,
                backgroundColor: colors.surface,
                color: colors.text,
                padding: spacing.md,
                borderRadius: radius.md,
              }}
            />

            <Pressable
              onPress={sendComment}
              disabled={posting}
              style={{
                marginLeft: spacing.sm,
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="send"
                size={22}
                color={colors.primary}
              />
            </Pressable>
          </View>
        )}

        {/* COMMENTI */}
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg }}
          renderItem={({ item }) => (
            <View
              style={{
                marginBottom: spacing.lg,
                paddingLeft: spacing.md,
                borderLeftWidth: 2,
                borderColor: colors.border,
              }}
            >
              {item.users?.id && (
                <Pressable
                  onPress={() => {
                    if (item.users!.id === meId) {
                      router.push("/profile");
                    } else {
                      router.push({
                        pathname: "/users/[userId]",
                        params: { userId: item.users!.id },
                      });
                    }
                  }}
                >
                  <Text
                    style={{
                      color: colors.text,
                      fontWeight: "bold",
                    }}
                  >
                    @{item.users.username}
                  </Text>
                </Pressable>
              )}

              {/* COMMENT */}
              <Markdown
                style={{
                  body: {
                    color: colors.text,
                    fontSize: 15,
                    lineHeight: 21,
                    marginTop: 4,
                  },
                  strong: { fontWeight: "700" },
                  em: { fontStyle: "italic" },
                  link: { color: colors.primary },
                }}
              >
                {item.content}
              </Markdown>
            </View>
          )}
        />
      </View>
    </>
  );
}
