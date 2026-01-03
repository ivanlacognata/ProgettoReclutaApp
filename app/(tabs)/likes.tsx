import { Stack, router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { getLikesForPostApi } from "../../api/likes";
import { getMyPostsApi } from "../../api/posts";
import { getMeApi } from "../../api/users";
import { colors, radius, spacing } from "../../theme";

/* ===============================
   TYPES
   =============================== */
type Notification = {
  id: string;
  postId: string;
  postContent: string;
  likerId: string;
  likerUsername: string;
  createdAt: string;
};

type Post = {
  id: string;
  content: string;
};

/* ===============================
   COMPONENT
   =============================== */
export default function LikesNotifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLogged, setIsLogged] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setLoading(true);

        const token = await SecureStore.getItemAsync("token");
        if (!token) {
          setIsLogged(false);
          setItems([]);
          setLoading(false);
          return;
        }

        setIsLogged(true);

        const me = await getMeApi();
        const myPosts: Post[] = await getMyPostsApi(me.id);

        const perPost = await Promise.all(
          myPosts.map(async (post) => {
            const likes = await getLikesForPostApi(post.id);

            return likes.map((lk: any) => ({
              id: lk.id,
              postId: post.id,
              postContent: post.content,
              likerId: lk.user_id,
              likerUsername: lk.users?.username ?? "Utente",
              createdAt: lk.created_at,
            }));
          })
        );

        const flat = perPost
          .flat()
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          );

        setItems(flat);
        setLoading(false);
      };

      load();
    }, [])
  );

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


  return (
    <>
      {/* HEADER NATIVO */}
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER */}
      <View
        style={{
          paddingTop: spacing.lg * 2,
          paddingBottom: spacing.lg,
          paddingHorizontal: spacing.lg,
          borderBottomWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bg,
        }}
      >
        <Text
          style={{
            color: colors.text,
            fontSize: 20,
            fontWeight: "bold",
            textAlign: "center",
          }}
        >
          Likes
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: spacing.lg }}
      >
        {/* OSPITE */}
        {!isLogged && (
          <View style={{ marginTop: spacing.lg }}>
            <Text
              style={{
                color: colors.textMuted,
                textAlign: "center",
                marginBottom: spacing.md,
              }}
            >
              Accedi per vedere i like ricevuti
            </Text>

            <Pressable
              onPress={() => router.push("/login")}
              style={{
                backgroundColor: colors.primary,
                padding: spacing.md,
                borderRadius: radius.md,
              }}
            >
              <Text
                style={{
                  color: "white",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                Login
              </Text>
            </Pressable>
          </View>
        )}

        {/* NESSUN LIKE */}
        {isLogged && items.length === 0 && (
          <Text
            style={{
              color: colors.textMuted,
              textAlign: "center",
              marginTop: spacing.lg,
            }}
          >
            Nessuno ha ancora messo like ai tuoi post
          </Text>
        )}

        {/* LISTA LIKE */}
        {items.map((n) => (
          <View
            key={n.id}
            style={{
              backgroundColor: colors.surface,
              padding: spacing.md,
              borderRadius: radius.lg,
              marginBottom: spacing.md,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontWeight: "bold",
                marginBottom: 4,
              }}
            >
              @{n.likerUsername}
            </Text>

            <Text style={{ color: colors.textMuted, marginBottom: 8 }}>
              ha messo like al tuo post
            </Text>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/comments/[postId]",
                  params: { postId: n.postId },
                })
              }
              style={{
                paddingLeft: spacing.sm,
                borderLeftWidth: 3,
                borderColor: colors.border,
              }}
            >
              <Text
                numberOfLines={2}
                style={{ color: colors.text }}
              >
                {n.postContent}
              </Text>
            </Pressable>

            <Text
              style={{
                fontSize: 12,
                color: colors.textMuted,
                marginTop: spacing.sm,
              }}
            >
              {new Date(n.createdAt).toLocaleString("it-IT")}
            </Text>
          </View>
        ))}
      </ScrollView>
    </>
  );
}
