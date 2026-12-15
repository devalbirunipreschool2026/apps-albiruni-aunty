import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { CheckCheck } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { NotificationListItem } from "@/features/notifications/components/notification-list-item";
import {
  useNotificationMutations,
  useNotificationsInfiniteQuery,
} from "@/features/notifications/use-notifications";
import type { UserNotificationItem } from "@/shared/api/types";
import { resolveNotificationTargetRoute } from "@/shared/lib/notification-routing";
import { AppButton } from "@/shared/ui/app-button";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { StateCard } from "@/shared/ui/state-card";
import { useAppTheme } from "@/shared/ui/theme";
import { SCREEN_TOURS } from "@/shared/ui/tour/screen-tours";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";

export function NotificationsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const [unreadOnly, setUnreadOnly] = useState(false);

  const notificationsQuery = useNotificationsInfiniteQuery(unreadOnly);
  const { markReadMutation, markAllReadMutation } = useNotificationMutations();

  useScreenTour({
    screenKey: "notifications",
    steps: SCREEN_TOURS.notifications,
    enabled: !notificationsQuery.isPending,
  });

  const handleOpenItem = (item: UserNotificationItem) => {
    if (!item.is_read) {
      markReadMutation.mutate(item.id);
    }
    const destination = resolveNotificationTargetRoute(
      item.target_url,
      item.data
    );
    if (destination && destination !== "/notifications") {
      router.push(destination as never);
    }
  };

  const visibleItems =
    notificationsQuery.isPending || notificationsQuery.isError
      ? []
      : notificationsQuery.items;

  return (
    <ScreenShell scrollable={false} hasNativeHeader hideNotificationsHeaderAction>
      <View style={{ gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
        <TourTarget screenKey="notifications" stepId="controls">
          <View style={{ gap: theme.spacing.sm }}>
            <View style={[styles.filterRow, { gap: theme.spacing.sm }]}>
              {[
                { label: "Semua", value: false },
                { label: "Belum Dibaca", value: true },
              ].map((tab) => {
                const active = unreadOnly === tab.value;
                return (
                  <Pressable
                    key={tab.label}
                    onPress={() => setUnreadOnly(tab.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.filterChip,
                      {
                        minHeight: theme.touchTarget.min,
                        borderRadius: theme.radii.pill,
                        borderWidth: theme.borderWidths.hairline,
                        paddingHorizontal: theme.spacing.lg,
                        backgroundColor: active ? theme.primary : theme.card,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        theme.typography.label,
                        { color: active ? theme.primaryText : theme.text },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {notificationsQuery.unreadCount > 0 ? (
              <AppButton
                label="Tandai Semua Dibaca"
                variant="outline"
                pill
                loading={markAllReadMutation.isPending}
                onPress={() => markAllReadMutation.mutate()}
                icon={
                  <CheckCheck size={theme.iconSize.sm} color={theme.primary} />
                }
              />
            ) : null}
          </View>
        </TourTarget>
      </View>

      <View style={styles.listWrapper}>
        <TourTarget screenKey="notifications" stepId="list" fill>
          <View style={styles.listWrapper}>
            <FlashList
              data={visibleItems}
              keyExtractor={(item) => String(item.id)}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: theme.spacing.scrollBottom,
              }}
              ItemSeparatorComponent={() => (
                <View style={{ height: theme.spacing.sm }} />
              )}
              refreshing={
                notificationsQuery.isRefetching &&
                !notificationsQuery.isFetchingNextPage
              }
              onRefresh={() => void notificationsQuery.refetch()}
              onEndReached={() => {
                if (
                  notificationsQuery.hasNextPage &&
                  !notificationsQuery.isFetchingNextPage
                ) {
                  void notificationsQuery.fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.4}
              ListEmptyComponent={
                notificationsQuery.isPending ? (
                  <StateCard
                    variant="loading"
                    title="Memuat kotak masuk notifikasi..."
                  />
                ) : notificationsQuery.isError ? (
                  <StateCard
                    variant="error"
                    title="Gagal memuat notifikasi"
                    description={
                      notificationsQuery.error instanceof Error
                        ? notificationsQuery.error.message
                        : "Terjadi kesalahan jaringan."
                    }
                    actionLabel="Muat Ulang"
                    onAction={() => void notificationsQuery.refetch()}
                  />
                ) : (
                  <StateCard
                    variant="empty"
                    title="Belum ada notifikasi"
                    description="Info absensi, daily report, rapor, dan pengumuman sekolah akan tampil di sini."
                  />
                )
              }
              ListFooterComponent={
                notificationsQuery.isFetchingNextPage ? (
                  <View style={{ paddingVertical: theme.spacing.lg }}>
                    <ActivityIndicator color={theme.primary} />
                  </View>
                ) : undefined
              }
              renderItem={({ item }) => (
                <NotificationListItem
                  item={item}
                  onPress={() => handleOpenItem(item)}
                />
              )}
            />
          </View>
        </TourTarget>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterChip: {
    alignItems: "center",
    justifyContent: "center",
  },
  listWrapper: {
    flex: 1,
  },
});
