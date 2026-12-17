import { useEffect, useState } from "react";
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
    let frameId = 0;
    const timer = setTimeout(() => {
      frameId = requestAnimationFrame(() => {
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
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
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
