import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { StateCard } from "@/shared/ui/state-card";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <ScreenShell scrollable={false}>
      <View style={styles.container}>
        <StateCard
          variant="empty"
          title="Halaman tidak ditemukan"
          description="Tautan yang Anda buka tidak tersedia di aplikasi Al-Biruni Aunty."
          actionLabel="Kembali ke Beranda"
          onAction={() => router.replace("/")}
        />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
  },
});
