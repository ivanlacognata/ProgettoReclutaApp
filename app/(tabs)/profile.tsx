import { Ionicons } from "@expo/vector-icons";
import { Stack, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import Markdown from "react-native-markdown-display";

import { getCommentsCountApi, getMyCommentsApi } from "../../api/comments";
import {
  getLikesCountApi,
  getMyLikeApi,
  getMyLikesApi,
} from "../../api/likes";
import { getMyPostsApi, getPostByIdApi } from "../../api/posts";
import { getMeApi, updateMeApi } from "../../api/users";
import { colors, radius, spacing } from "../../theme";

/* ===============================
   TYPES
   =============================== */
type Tab = "posts" | "likes" | "comments";

type Post = {
  id: string;
  user_id: string;
  content: string;
  users?: { id: string; username: string };
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
};

type Comment = {
  id: string;
  content: string;
  post_id: string;
  post?: {
    content: string;
    users?: { id: string; username: string };
  };
};

type User = {
  id: string;
  username: string;
  email: string;
  bio?: string;
};

/* ===============================
   LAYOUT
   =============================== */
const screenWidth = Dimensions.get("window").width;
const TAB_WIDTH = screenWidth / 3;

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<Tab>("posts");
  const underlineX = useRef(new Animated.Value(0)).current;

  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [myLikes, setMyLikes] = useState<Post[]>([]);
  const [myComments, setMyComments] = useState<Comment[]>([]);

  const [editing, setEditing] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");

  /* ===============================
     INIT
     =============================== */
  useEffect(() => {
    const init = async () => {
      const token = await SecureStore.getItemAsync("token");
      if (!token) {
        router.replace("/login");
        return;
      }

      const me = await getMeApi();
      setUser(me);

      await Promise.all([
        loadMyPosts(me.id),
        loadMyLikes(me.id),
        loadMyComments(me.id),
      ]);

      setLoading(false);
    };

    init();
  }, []);

  /* ===============================
     TAB ANIMATION
     =============================== */
  useEffect(() => {
    Animated.timing(underlineX, {
      toValue:
        activeTab === "posts"
          ? 0
          : activeTab === "likes"
          ? TAB_WIDTH
          : TAB_WIDTH * 2,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  /* ===============================
     LOADERS
     =============================== */
  const loadMyPosts = async (userId: string) => {
    const token = await SecureStore.getItemAsync("token");
    const data = await getMyPostsApi(userId);

    const enriched = await Promise.all(
      data.map(async (p: any) => ({
        id: p.id,
        user_id: p.user_id,
        content: p.content,
        users: p.users,
        likesCount: await getLikesCountApi(p.id),
        likedByMe: token ? await getMyLikeApi(p.id) : false,
        commentsCount: await getCommentsCountApi(p.id),
      }))
    );

    setMyPosts(enriched);
  };

  const loadMyLikes = async (userId: string) => {
    const data = await getMyLikesApi(userId);

    const enriched = await Promise.all(
      data.map(async (l: any) => ({
        id: l.posts.id,
        user_id: l.posts.user_id,
        content: l.posts.content,
        users: l.posts.users,
        likesCount: await getLikesCountApi(l.posts.id),
        likedByMe: true,
        commentsCount: await getCommentsCountApi(l.posts.id),
      }))
    );

    setMyLikes(enriched);
  };

  const loadMyComments = async (userId: string) => {
    const data = await getMyCommentsApi(userId);

    const enriched = await Promise.all(
      data.map(async (c: any) => {
        const post = await getPostByIdApi(c.post_id);
        return {
          id: c.id,
          content: c.content,
          post_id: c.post_id,
          post: {
            content: post.content,
            users: post.users,
          },
        };
      })
    );

    setMyComments(enriched);
  };

  /* ===============================
     GUARD
     =============================== */
  if (loading || !user) {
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

      {/* HEADER */}
      <View
        style={{
          paddingTop: spacing.lg * 2,
          paddingBottom: spacing.lg,
          borderBottomWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bg,
        }}
      >
        <Text
          style={{
            color: colors.text,
            fontSize: 22,
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          Profilo
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: spacing.lg }}
      >
        {/* PROFILE BOX */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: spacing.lg,
            marginBottom: spacing.lg,
          }}
        >
          {!editing ? (
            <>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 18,
                    fontWeight: "bold",
                  }}
                >
                  @{user.username}
                </Text>

                <View style={{ flexDirection: "row", gap: spacing.md }}>
                  <Pressable
                    onPress={() => {
                      setEditUsername(user.username);
                      setEditBio(user.bio || "");
                      setEditing(true);
                    }}
                  >
                    <Ionicons
                      name="create-outline"
                      size={22}
                      color={colors.primary}
                    />
                  </Pressable>

                  <Pressable
                    onPress={async () => {
                      await SecureStore.deleteItemAsync("token");
                      router.replace("/");
                    }}
                  >
                    <Ionicons
                      name="log-out-outline"
                      size={22}
                      color={colors.danger}
                    />
                  </Pressable>
                </View>
              </View>

              <Text style={{ color: colors.textMuted }}>{user.email}</Text>

              {/* BIO */}
              <Markdown
                style={{
                  body: {
                    color: colors.text,
                    marginTop: spacing.sm,
                  },
                  strong: { fontWeight: "700" },
                  em: { fontStyle: "italic" },
                  link: { color: colors.primary },
                }}
              >
                {user.bio || "Nessuna bio"}
              </Markdown>
            </>
          ) : (
            <>
              <TextInput
                value={editUsername}
                onChangeText={setEditUsername}
                placeholder="Username"
                placeholderTextColor={colors.textMuted}
                style={{
                  backgroundColor: colors.bg,
                  color: colors.text,
                  padding: spacing.sm,
                  borderRadius: radius.md,
                  marginBottom: spacing.sm,
                }}
              />

              <TextInput
                value={editBio}
                onChangeText={setEditBio}
                placeholder="Bio"
                placeholderTextColor={colors.textMuted}
                multiline
                style={{
                  backgroundColor: colors.bg,
                  color: colors.text,
                  padding: spacing.sm,
                  borderRadius: radius.md,
                }}
              />

              <Pressable
                onPress={async () => {
                  const updated = await updateMeApi(user.id, {
                    username: editUsername,
                    bio: editBio,
                  });
                  setUser(updated);
                  setEditing(false);
                }}
              >
                <Text style={{ color: colors.primary, marginTop: spacing.sm }}>
                  Salva
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {/* ===== TABS ===== */}
        <View style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: "row" }}>
            {(["posts", "likes", "comments"] as Tab[]).map((tab) => (
              <Pressable
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={{ width: TAB_WIDTH, alignItems: "center" }}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontWeight: activeTab === tab ? "bold" : "normal",
                  }}
                >
                  {tab === "posts"
                    ? `Post (${myPosts.length})`
                    : tab === "likes"
                    ? `Like (${myLikes.length})`
                    : `Commenti (${myComments.length})`}
                </Text>
              </Pressable>
            ))}
          </View>

          <Animated.View
            style={{
              height: 2,
              width: TAB_WIDTH,
              backgroundColor: colors.primary,
              transform: [{ translateX: underlineX }],
            }}
          />
        </View>

        {/* POSTS */}
        {activeTab === "posts" &&
          myPosts.map((p) => (
            <Card key={p.id}>
              <PostCard post={p} meId={user.id} />
            </Card>
          ))}

        {/* LIKES */}
        {activeTab === "likes" &&
          myLikes.map((p) => (
            <Card key={p.id}>
              <PostCard post={p} meId={user.id} />
            </Card>
          ))}

        {/* COMMENTS */}
        {activeTab === "comments" &&
          myComments.map((c) => (
            <Card key={c.id}>
              <Text style={{ color: colors.textMuted, marginBottom: 4 }}>
                Commento su:
              </Text>

              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/comments/[postId]",
                    params: { postId: c.post_id },
                  })
                }
              >
                <Text style={{ color: colors.text, fontWeight: "bold" }}>
                  @{c.post?.users?.username}
                </Text>

                {/* POST */}
                <Markdown
                  style={{
                    body: { color: colors.text },
                    strong: { fontWeight: "700" },
                    em: { fontStyle: "italic" },
                    link: { color: colors.primary },
                  }}
                >
                  {c.post?.content || ""}
                </Markdown>
              </Pressable>

              {/* COMMENT */}
              <Markdown
                style={{
                  body: {
                    color: colors.text,
                    fontStyle: "italic",
                    marginTop: spacing.sm,
                  },
                  strong: { fontWeight: "700" },
                  em: { fontStyle: "italic" },
                  link: { color: colors.primary },
                }}
              >
                {c.content}
              </Markdown>
            </Card>
          ))}
      </ScrollView>
    </>
  );
}

/* ===============================
   CARD
   =============================== */
function Card({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing.lg,
        marginBottom: spacing.md,
      }}
    >
      {children}
    </View>
  );
}

/* ===============================
   POST CARD
   =============================== */
function PostCard({ post, meId }: { post: Post; meId: string }) {
  return (
    <View>
      <Pressable
        onPress={() =>
          post.user_id === meId
            ? router.push("/profile")
            : router.push({
                pathname: "/users/[userId]",
                params: { userId: post.user_id },
              })
        }
      >
        <Text style={{ fontWeight: "bold", color: colors.text }}>
          @{post.users?.username}
        </Text>
      </Pressable>

      {/* POST */}
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/comments/[postId]",
            params: { postId: post.id },
          })
        }
      >
        <Markdown
          style={{
            body: { color: colors.text },
            strong: { fontWeight: "700" },
            em: { fontStyle: "italic" },
            link: { color: colors.primary },
          }}
        >
          {post.content}
        </Markdown>
      </Pressable>

      <View style={{ flexDirection: "row", gap: 20, marginTop: 6 }}>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <Ionicons
            name={post.likedByMe ? "heart" : "heart-outline"}
            size={20}
            color={post.likedByMe ? colors.danger : colors.textMuted}
          />
          <Text style={{ color: colors.textMuted }}>
            {post.likesCount}
          </Text>
        </View>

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
  );
}
