import { Clock, LogIn, LogOut } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import type { GuruAttendanceItem } from "@/shared/api/types";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

interface AttendanceTodayCardProps {
  currentTime: string;
  today: GuruAttendanceItem | null;
  catatan: string;
  submitting: boolean;
  onChangeCatatan: (text: string) => void;
  onCheckIn: () => void;
  onCheckOut: () => void;
}

export function AttendanceTodayCard({
  currentTime,
  today,
  catatan,
  submitting,
  onChangeCatatan,
  onCheckIn,
  onCheckOut,
}: AttendanceTodayCardProps) {
  const theme = useAppTheme();

  return (
    <SectionCard title="Absensi Hari Ini" tone="sky">
      <View
        style={[
          styles.clockBanner,
          {
            borderRadius: theme.radii.md,
            borderWidth: theme.borderWidths.hairline,
            borderColor: theme.cardSkyBorder,
            backgroundColor: theme.surface,
            padding: theme.spacing.md,
            gap: theme.spacing.md,
          },
        ]}
      >
        <View
          style={[
            styles.clockIconBox,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.md,
              backgroundColor: theme.cardSky,
            },
          ]}
        >
          <Clock size={theme.iconSize.md} color={theme.primary} />
        </View>
        <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            Waktu Server Sekarang
          </Text>
          <Text
            style={[
              theme.typography.statValue,
              theme.typography.tabular,
              { color: theme.primary },
            ]}
          >
            {currentTime} WIB
          </Text>
        </View>
      </View>

      {today ? (
        <View
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: theme.borderWidths.hairline,
            borderRadius: theme.radii.md,
            padding: theme.spacing.md,
            gap: theme.spacing.sm,
          }}
        >
          <View style={[styles.timeGrid, { gap: theme.spacing.md }]}>
            <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
              <Text
                style={[theme.typography.caption, { color: theme.textMuted }]}
              >
                Check-in
              </Text>
              <Text
                style={[
                  theme.typography.bodyStrong,
                  theme.typography.tabular,
                  { color: theme.text },
                ]}
              >
                {today.check_in ?? "-"}
              </Text>
            </View>
            <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
              <Text
                style={[theme.typography.caption, { color: theme.textMuted }]}
              >
                Check-out
              </Text>
              <Text
                style={[
                  theme.typography.bodyStrong,
                  theme.typography.tabular,
                  { color: theme.text },
                ]}
              >
                {today.check_out ?? "-"}
              </Text>
            </View>
          </View>

          {today.catatan ? (
            <Text style={[theme.typography.body, { color: theme.textMuted }]}>
              Catatan: {today.catatan}
            </Text>
          ) : null}
        </View>
      ) : null}

      {!today?.check_in || !today.check_out ? (
        <View style={{ gap: theme.spacing.md }}>
          <AppInput
            label="Catatan Kehadiran (Opsional)"
            value={catatan}
            onChangeText={onChangeCatatan}
            placeholder="Contoh: Piket pagi cabang Ulak Karang"
          />
          {!today?.check_in ? (
            <AppButton
              label="Catat Check-in Sekarang"
              variant="primary"
              pill
              elevated
              loading={submitting}
              icon={
                <LogIn size={theme.iconSize.sm} color={theme.primaryText} />
              }
              onPress={onCheckIn}
            />
          ) : (
            <AppButton
              label="Catat Check-out Pulang"
              variant="teal"
              pill
              elevated
              loading={submitting}
              icon={<LogOut size={theme.iconSize.sm} color={theme.tealText} />}
              onPress={onCheckOut}
            />
          )}
        </View>
      ) : null}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  clockBanner: {
    flexDirection: "row",
    alignItems: "center",
  },
  clockIconBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  timeGrid: {
    flexDirection: "row",
  },
  flexOne: {
    flex: 1,
  },
});
