import { useRouter } from "expo-router";
import { KeyRound, LogOut, Shield } from "lucide-react-native";
import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { toast } from "sonner-native";
import { AuntyBioCard } from "@/features/attendance/components/aunty-bio-card";
import { AuntyProfileHeader } from "@/features/attendance/components/aunty-profile-header";
import { BiometricToggleRow } from "@/features/attendance/components/biometric-toggle-row";
import { NotificationToggleRow } from "@/features/attendance/components/notification-toggle-row";
import { useNotificationSettings } from "@/features/attendance/use-notification-settings";
import { useProfilePhotoUpload } from "@/features/attendance/use-profile-photo";
import { useAuth } from "@/features/auth/auth-context";
import { ChangePasswordModal } from "@/features/auth/change-password-modal";
import { AppButton } from "@/shared/ui/app-button";
import { DevicePermissionsModal } from "@/shared/ui/device-permissions-modal";
import { PhotoSourceSheet } from "@/shared/ui/photo-source-sheet";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";
import { useScreenTour } from "@/shared/ui/tour/tour-context";
import { TourTarget } from "@/shared/ui/tour/tour-target";
import type { TourStepConfig } from "@/shared/ui/tour/tour-types";

const profileTourSteps: TourStepConfig[] = [
  {
    id: "header",
    title: "Foto & Identitas Aunty",
    description:
      "Ketuk foto atau tombol Kelola Foto Profil untuk mengganti atau menghapus foto dari kamera dan galeri.",
    placement: "bottom",
  },
  {
    id: "bio",
    title: "Data Diri & Kelas Ampuan",
    description:
      "Lihat informasi lengkap akun Aunty mulai dari NIP, email sekolah, peran, hingga kelas yang diampu.",
    placement: "bottom",
  },
  {
    id: "preferences",
    title: "Notifikasi & Keamanan",
    description:
      "Atur switch pengingat push notifikasi harian dan kunci sidik jari atau Face ID pada perangkat yang mendukung.",
    placement: "top",
  },
  {
    id: "actions",
    title: "Kata Sandi & Keluar",
    description:
      "Ubah kata sandi berkala atau keluar dengan aman dari perangkat ini.",
    placement: "top",
  },
];

export function ProfileScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const {
    user,
    biometricEnabled,
    biometricCapability,
    toggleBiometricLock,
    signOut,
  } = useAuth();

  const avatarUrl = user?.guru?.foto_url ?? null;
  const {
    uploadingPhoto,
    photoSheetOpen,
    openPhotoSheet,
    closePhotoSheet,
    pickFromCamera,
    pickFromGallery,
    removePhoto,
  } = useProfilePhotoUpload();
  const {
    notificationEnabled,
    permissionGranted,
    togglingNotification,
    toggleNotifications,
  } = useNotificationSettings();

  const [togglingBiometric, setTogglingBiometric] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [permissionsModalOpen, setPermissionsModalOpen] = useState(false);

  useScreenTour({
    screenKey: "profile",
    steps: profileTourSteps,
    enabled: Boolean(user),
  });

  const handleBiometricToggle = async (nextValue: boolean) => {
    setTogglingBiometric(true);
    const result = await toggleBiometricLock(nextValue);
    setTogglingBiometric(false);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(
      nextValue
        ? `Kunci ${biometricCapability.label} diaktifkan.`
        : `Kunci ${biometricCapability.label} dinonaktifkan.`
    );
  };

  const handleSignOut = () => {
    Alert.alert(
      "Keluar Akun",
      "Apakah Aunty yakin ingin keluar dari sesi saat ini?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => {
            void signOut().then(() => {
              router.replace("/(auth)/login");
            });
          },
        },
      ]
    );
  };

  const displayName =
    user?.guru?.nama_lengkap ?? user?.name ?? "Aunty Al-Biruni";
  const isPendamping = Boolean(user?.guru?.guru_utama_id);
  const kelasName = user?.guru?.kelas?.nama_kelas;

  return (
    <ScreenShell hasNativeHeader hideProfileHeaderAction>
      <TourTarget screenKey="profile" stepId="header">
        <SectionCard tone="sky">
          <AuntyProfileHeader
            displayName={displayName}
            isPendamping={isPendamping}
            kelasName={kelasName}
            avatarUrl={avatarUrl}
            uploadingPhoto={uploadingPhoto}
            onPhotoPress={openPhotoSheet}
          />
        </SectionCard>
      </TourTarget>

      <TourTarget screenKey="profile" stepId="bio">
        <AuntyBioCard user={user} />
      </TourTarget>

      <TourTarget screenKey="profile" stepId="preferences">
        <View style={{ gap: theme.spacing.sm }}>
          <Text style={[theme.typography.eyebrow, { color: theme.textMuted }]}>
            NOTIFIKASI DAN KEAMANAN
          </Text>
          <NotificationToggleRow
            enabled={notificationEnabled}
            permissionGranted={permissionGranted}
            toggling={togglingNotification}
            onToggle={(nextValue) => void toggleNotifications(nextValue)}
          />
          <BiometricToggleRow
            enabled={biometricEnabled}
            capability={biometricCapability}
            toggling={togglingBiometric}
            onToggle={(nextValue) => void handleBiometricToggle(nextValue)}
          />
        </View>
      </TourTarget>

      <TourTarget screenKey="profile" stepId="actions">
        <View style={[styles.actionsGroup, { gap: theme.spacing.sm }]}>
          <AppButton
            label="Izin Perangkat (Notif, Kamera, GPS)"
            variant="outline"
            onPress={() => setPermissionsModalOpen(true)}
            icon={<Shield size={theme.iconSize.sm} color={theme.primary} />}
          />
          <AppButton
            label="Ubah Kata Sandi"
            variant="outline"
            onPress={() => setPasswordModalOpen(true)}
            icon={<KeyRound size={theme.iconSize.sm} color={theme.primary} />}
          />
          <AppButton
            label="Keluar Akun"
            variant="danger"
            onPress={handleSignOut}
            icon={<LogOut size={theme.iconSize.sm} color={theme.redText} />}
          />
        </View>
      </TourTarget>

      <PhotoSourceSheet
        visible={photoSheetOpen}
        hasCurrentPhoto={Boolean(avatarUrl)}
        loading={uploadingPhoto}
        onClose={closePhotoSheet}
        onPickCamera={() => void pickFromCamera()}
        onPickGallery={() => void pickFromGallery()}
        onRemovePhoto={() => void removePhoto()}
      />

      <ChangePasswordModal
        visible={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />

      <DevicePermissionsModal
        visible={permissionsModalOpen}
        onClose={() => setPermissionsModalOpen(false)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  actionsGroup: {
    width: "100%",
  },
});
