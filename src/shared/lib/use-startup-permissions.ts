import { useEffect, useState } from "react";
import { InteractionManager } from "react-native";
import {
  getAllDevicePermissionsSnapshot,
  hasCompletedPermissionsOnboarding,
  markPermissionsOnboardingDone,
} from "@/shared/lib/device-permissions";

export function useStartupPermissionsPrompt(ready: boolean) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ready) {
      return undefined;
    }

    let cancelled = false;
    const task = InteractionManager.runAfterInteractions(() => {
      void (async () => {
        const done = await hasCompletedPermissionsOnboarding();
        if (cancelled || done) {
          return;
        }
        const snapshot = await getAllDevicePermissionsSnapshot();
        const needsPrompt = Object.values(snapshot).some(
          (entry) => !entry.granted
        );
        if (!cancelled && needsPrompt) {
          setVisible(true);
        } else if (!cancelled) {
          await markPermissionsOnboardingDone();
        }
      })();
    });

    return () => {
      cancelled = true;
      task.cancel();
    };
  }, [ready]);

  const dismiss = () => {
    setVisible(false);
    void markPermissionsOnboardingDone();
  };

  return {
    permissionsModalVisible: visible,
    dismissPermissionsModal: dismiss,
  };
}
