import { Image, type ImageLoadEventData } from "expo-image";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useAppTheme } from "@/shared/ui/theme";

interface FlexiblePhotoProps {
  uri: string;
  accessibilityLabel: string;
  minAspectRatio?: number;
  maxAspectRatio?: number;
}

export function FlexiblePhoto({
  uri,
  accessibilityLabel,
  minAspectRatio = 0.65,
  maxAspectRatio = 2.2,
}: FlexiblePhotoProps) {
  const theme = useAppTheme();
  const [aspectRatio, setAspectRatio] = useState(4 / 3);

  const handleLoad = (event: ImageLoadEventData) => {
    const w = event.source.width;
    const h = event.source.height;
    if (w > 0 && h > 0) {
      const natural = w / h;
      const clamped = Math.min(maxAspectRatio, Math.max(minAspectRatio, natural));
      setAspectRatio(clamped);
    }
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          borderRadius: theme.radii.md,
          backgroundColor: theme.muted,
        },
      ]}
    >
      <Image
        source={{ uri }}
        onLoad={handleLoad}
        style={[styles.image, { aspectRatio }]}
        contentFit="contain"
        transition={theme.motion.fast}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    overflow: "hidden",
  },
  image: {
    width: "100%",
  },
});
