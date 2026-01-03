import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { getCommentsCountApi, getMyCommentsApi } from "../../api/comments";
import {
  getLikesCountApi,
  getMyLikeApi,
  getMyLikesApi,
  likePostApi,
  unlikePostApi,
} from "../../api/likes";
import { getMyPostsApi } from "../../api/posts";
import { getUserByIdApi } from "../../api/users";
import { colors, radius, spacing } from "../../theme";

/* ===============================
   TYPES
   =============================== */
type User = {
  id: string;
  username: string;
  bio?: string;
};

type Post = {
  id: string;
  content: string;
  users?: { username: string };
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
};

export default function PublicProfile() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const rawUserId = Array.isArray(userId) ? userId[0] : userId;

  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const [likesGiven, setLikesGiven] = useState(0);
  const [commentsGiven, setCommentsGiven] = useState(0);

  /* ===============================
     LOAD PROFILE
     =============================== */
  useEffect(() => {
    if (!rawUserId) return;

    const load = async () => {
      try {
        const token = await SecureStore.getItemAsync("token");

        const userData = await getUserByIdApi(rawUserId);
        setUser(userData);

        const postsData = await getMyPostsApi(rawUserId);

        const enriched = await Promise.all(
          postsData.map(async (post: any) => ({
            id: post.id,
            content: post.content,
            users: post.users,
            likesCount: await getLikesCountApi(post.id),
            likedByMe: token ? await getMyLikeApi(post.id) : false,
            commentsCount: await getCommentsCountApi(post.id),
          }))
        );

        setPosts(enriched);

        const likes = await getMyLikesApi(rawUserId);
        setLikesGiven(likes.length);

        const comments = await getMyCommentsApi(rawUserId);
        setCommentsGiven(comments.length);
      } catch (err) {
        console.error("Errore profilo pubblico", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [rawUserId]);

  /* ===============================
     TOGGLE LIKE
     =============================== */
  const toggleLike = async (post: Post) => {
    const token = await SecureStore.getItemAsync("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      if (post.likedByMe) {
        await unlikePostApi(post.id);
        post.likesCount--;
      } else {
        await likePostApi(post.id);
        post.likesCount++;
      }

      post.likedByMe = !post.likedByMe;
      setPosts([...posts]);
    } catch {}
  };

  /* ===============================
     LOADING
     =============================== */
  if (loading) {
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


  if (!user) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Text style={{ color: colors.text }}>Utente non trovato</Text>
      </View>
    );
  }

  /* ===============================
     RENDER
     =============================== */
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg }}
    >
      {/* BACK */}
      <Pressable onPress={() => router.back()} style={{ marginBottom: spacing.md }}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </Pressable>

      {/* HEADER */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: spacing.lg,
          marginBottom: spacing.lg,
        }}
      >
        <Text
          style={{
            fontSize: 22,
            fontWeight: "bold",
            color: colors.text,
          }}
        >
          @{user.username}
        </Text>

        <Text style={{ marginTop: 6, color: colors.textMuted }}>
          {user.bio || "Nessuna bio"}
        </Text>
      </View>

      {/* COUNTERS */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: spacing.lg,
        }}
      >
        <Counter label="Post" value={posts.length} />
        <Counter label="Like" value={likesGiven} />
        <Counter label="Commenti" value={commentsGiven} />
      </View>

      {/* POSTS */}
      {posts.length === 0 ? (
        <Text style={{ color: colors.textMuted, textAlign: "center" }}>
          Nessun post pubblicato
        </Text>
      ) : (
        posts.map((post) => (
          <View
            key={post.id}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.md,
              padding: spacing.lg,
              marginBottom: spacing.md,
            }}
          >
            <Text style={{ fontWeight: "bold", color: colors.text }}>
              @{post.users?.username}
            </Text>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/comments/[postId]",
                  params: { postId: post.id },
                })
              }
            >
              <Text style={{ color: colors.text }}>{post.content}</Text>
            </Pressable>

            <View style={{ flexDirection: "row", gap: 20, marginTop: 6 }}>
              <Pressable
                onPress={() => toggleLike(post)}
                style={{ flexDirection: "row", gap: 6 }}
              >
                <Ionicons
                  name={post.likedByMe ? "heart" : "heart-outline"}
                  size={20}
                  color={post.likedByMe ? colors.danger : colors.textMuted}
                />
                <Text style={{ color: colors.textMuted }}>
                  {post.likesCount}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/comments/[postId]",
                    params: { postId: post.id },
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
                  {post.commentsCount}
                </Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

/* ===============================
   COUNTER COMPONENT
   =============================== */
function Counter({ label, value }: { label: string; value: number }) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        alignItems: "center",
        flex: 1,
        marginHorizontal: 4,
      }}
    >
      <Text style={{ fontWeight: "bold", color: colors.text }}>
        {value}
      </Text>
      <Text style={{ color: colors.textMuted }}>{label}</Text>
    </View>
  );
}
