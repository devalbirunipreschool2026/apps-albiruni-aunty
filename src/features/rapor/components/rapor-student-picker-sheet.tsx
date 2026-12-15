import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { Search } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { RaporFormOptions } from "@/shared/api/types";
import { AppInput } from "@/shared/ui/app-input";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { StudentPickerRow } from "@/shared/ui/student-picker-row";
import { useAppTheme } from "@/shared/ui/theme";

type RaporStudentOption = RaporFormOptions["siswa_list"][number];

interface RaporStudentPickerSheetProps {
  visible: boolean;
  students: RaporStudentOption[];
  selectedId: number;
  onClose: () => void;
  onSelect: (siswaId: number) => void;
}

export function RaporStudentPickerSheet({
  visible,
  students,
  selectedId,
  onClose,
  onSelect,
}: RaporStudentPickerSheetProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        setSearch("");
        sheetRef.current?.present();
      }, 0);
      return () => clearTimeout(timer);
    }
    sheetRef.current?.dismiss();
    return undefined;
  }, [visible]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return students;
    }
    return students.filter(
      (s) =>
        s.nama_lengkap.toLowerCase().includes(q) ||
        (s.nama_panggilan ?? "").toLowerCase().includes(q)
    );
  }, [search, students]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={["65%", "88%"]}
      enableDynamicSizing={false}
      enablePanDownToClose
      topInset={insets.top}
      backdropComponent={renderBackdrop}
      onDismiss={onClose}
      backgroundStyle={{
        backgroundColor: theme.card,
        borderTopLeftRadius: theme.radii.xl,
        borderTopRightRadius: theme.radii.xl,
      }}
      handleIndicatorStyle={{ backgroundColor: theme.border }}
    >
      <View
        style={{
          paddingLeft: Math.max(layout.gutter, insets.left),
          paddingRight: Math.max(layout.gutter, insets.right),
          paddingTop: theme.spacing.sm,
          paddingBottom: theme.spacing.md,
          gap: theme.spacing.md,
        }}
      >
        <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
          Pilih Siswa Rapor
        </Text>
        <AppInput
          label="Cari Nama Siswa"
          value={search}
          onChangeText={setSearch}
          placeholder="Ketik nama lengkap atau panggilan..."
          leftIcon={<Search size={theme.iconSize.sm} color={theme.textMuted} />}
        />
      </View>

      <BottomSheetFlatList
        data={filtered}
        keyExtractor={(item: RaporStudentOption) => String(item.id)}
        contentContainerStyle={{
          paddingLeft: Math.max(layout.gutter, insets.left),
          paddingRight: Math.max(layout.gutter, insets.right),
          paddingBottom: theme.spacing.xxl + insets.bottom,
          gap: theme.spacing.sm,
        }}
        ListEmptyComponent={
          <Text style={[theme.typography.body, { color: theme.textMuted }]}>
            Tidak ada siswa yang cocok dengan pencarian.
          </Text>
        }
        renderItem={({ item }: { item: RaporStudentOption }) => (
          <StudentPickerRow
            namaLengkap={item.nama_lengkap}
            namaPanggilan={item.nama_panggilan}
            kelasLabel={item.kelas?.nama_kelas}
            fotoUrl={item.foto_url}
            selected={item.id === selectedId}
            onPress={() => {
              onSelect(item.id);
              sheetRef.current?.dismiss();
            }}
          />
        )}
      />
    </BottomSheetModal>
  );
}
