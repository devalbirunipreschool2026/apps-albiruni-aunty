import { useNavigation } from "expo-router";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type ReactNode,
} from "react";
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type Edge,
} from "react-native-safe-area-context";
import { HeaderIconActions } from "@/shared/ui/header-icon-actions";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { ScreenScrollContext } from "@/shared/ui/screen-scroll-context";
import { useAppTheme } from "@/shared/ui/theme";

interface ScreenShellProps {
  children: ReactNode;
  header?: ReactNode;
  hasNativeHeader?: boolean;
  hideProfileHeaderAction?: boolean;
  inTabBar?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  scrollable?: boolean;
}

function NativeStackHeaderSync({ hideProfile }: { hideProfile: boolean }) {
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => <HeaderIconActions hideProfile={hideProfile} />,
    });
  }, [hideProfile, navigation]);

  return null;
}

export function ScreenShell({
  children,
  header,
  hasNativeHeader = false,
  hideProfileHeaderAction = false,
  inTabBar = false,
  refreshing = false,
  onRefresh,
  scrollable = true,
}: ScreenShellProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrollYRef = useRef(0);

  const scrollContextValue = useMemo(
    () => ({
      getScrollY: () => scrollYRef.current,
      scrollToY: (y: number) => {
        scrollRef.current?.scrollTo({ y, animated: true });
      },
    }),
    []
  );

  const needsTopInset = !header && !hasNativeHeader;
  const needsBottomSafeAreaView = !scrollable && !inTabBar;

  const safeEdges: Edge[] = ["left", "right"];
  if (needsTopInset) {
    safeEdges.push("top");
  }
  if (needsBottomSafeAreaView) {
    safeEdges.push("bottom");
  }

  const scrollBottomPadding =
    theme.spacing.scrollBottom + (inTabBar ? 0 : insets.bottom);

  return (
    <SafeAreaView
      edges={safeEdges}
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      {hasNativeHeader ? (
        <NativeStackHeaderSync hideProfile={hideProfileHeaderAction} />
      ) : null}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flexOne}
      >
        {scrollable ? (
          <ScreenScrollContext.Provider value={scrollContextValue}>
            <ScrollView
              ref={scrollRef}
              onScroll={(event) => {
                scrollYRef.current = event.nativeEvent.contentOffset.y;
              }}
              scrollEventThrottle={16}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: scrollBottomPadding,
              }}
              refreshControl={
                onRefresh ? (
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={theme.primary}
                  />
                ) : undefined
              }
            >
              {header}
              <View
                style={[
                  styles.bodyContainer,
                  {
                    paddingHorizontal: layout.gutter,
                    paddingTop:
                      header || hasNativeHeader
                        ? theme.spacing.sm
                        : theme.spacing.lg,
                    maxWidth: layout.contentMaxWidth,
                    gap: theme.spacing.sectionGap,
                  },
                ]}
              >
                {children}
              </View>
            </ScrollView>
          </ScreenScrollContext.Provider>
        ) : (
          <View style={styles.flexOne}>
            {header}
            <View
              style={[
                styles.staticBody,
                {
                  paddingHorizontal: layout.gutter,
                  paddingTop:
                    header || hasNativeHeader
                      ? theme.spacing.sm
                      : theme.spacing.lg,
                  maxWidth: layout.contentMaxWidth,
                },
              ]}
            >
              {children}
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  bodyContainer: {
    width: "100%",
    alignSelf: "center",
  },
  staticBody: {
    flex: 1,
    width: "100%",
    alignSelf: "center",
  },
});
