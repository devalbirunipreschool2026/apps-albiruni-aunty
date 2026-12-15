import { useFocusEffect } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  hasSeenScreenTour,
  markScreenTourSeen,
} from "@/shared/lib/tour-storage";
import type {
  ScreenTourRegistration,
  TourRect,
  TourStepConfig,
  TourTargetHandle,
} from "@/shared/ui/tour/tour-types";

interface ProductTourContextValue {
  isOpen: boolean;
  activeScreenKey: string | null;
  steps: TourStepConfig[];
  currentIndex: number;
  activeTargetKey: string | null;
  highlightRect: TourRect | null;
  registerTarget: (
    screenKey: string,
    stepId: string,
    handle: TourTargetHandle
  ) => () => void;
  setCurrentScreen: (registration: ScreenTourRegistration) => void;
  startTour: (screenKey: string, steps: TourStepConfig[]) => Promise<void>;
  replayCurrentScreenTour: () => Promise<void>;
  nextStep: () => Promise<void>;
  prevStep: () => Promise<void>;
  stopTour: () => Promise<void>;
}

const ProductTourContext = createContext<ProductTourContextValue | null>(null);

export function ProductTourProvider({ children }: { children: ReactNode }) {
  const targetsRef = useRef<Map<string, TourTargetHandle>>(new Map());
  const currentScreenRef = useRef<ScreenTourRegistration | null>(null);
  const autoStartedRef = useRef<Set<string>>(new Set());

  const [isOpen, setIsOpen] = useState(false);
  const [activeScreenKey, setActiveScreenKey] = useState<string | null>(null);
  const [steps, setSteps] = useState<TourStepConfig[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [highlightRect, setHighlightRect] = useState<TourRect | null>(null);

  const measureStep = useCallback(
    async (screenKey: string, step: TourStepConfig | undefined) => {
      if (!step) {
        setHighlightRect(null);
        return;
      }
      const handle = targetsRef.current.get(`${screenKey}:${step.id}`);
      if (!handle) {
        setHighlightRect(null);
        return;
      }
      if (handle.scrollIntoView) {
        await handle.scrollIntoView();
      }
      const rect = await handle.measure();
      setHighlightRect(rect);
    },
    []
  );

  const registerTarget = useCallback(
    (screenKey: string, stepId: string, handle: TourTargetHandle) => {
      const key = `${screenKey}:${stepId}`;
      targetsRef.current.set(key, handle);
      return () => {
        targetsRef.current.delete(key);
      };
    },
    []
  );

  const setCurrentScreen = useCallback(
    (registration: ScreenTourRegistration) => {
      currentScreenRef.current = registration;
    },
    []
  );

  const startTour = useCallback(
    async (screenKey: string, nextSteps: TourStepConfig[]) => {
      if (nextSteps.length === 0) {
        return;
      }
      setActiveScreenKey(screenKey);
      setSteps(nextSteps);
      setCurrentIndex(0);
      setIsOpen(true);
      await measureStep(screenKey, nextSteps[0]);
    },
    [measureStep]
  );

  const stopTour = useCallback(async () => {
    const keyToMark = activeScreenKey;
    setIsOpen(false);
    setHighlightRect(null);
    setActiveScreenKey(null);
    setSteps([]);
    setCurrentIndex(0);
    if (keyToMark) {
      autoStartedRef.current.add(keyToMark);
      await markScreenTourSeen(keyToMark);
    }
  }, [activeScreenKey]);

  const nextStep = useCallback(async () => {
    if (!activeScreenKey) {
      return;
    }
    const nextIdx = currentIndex + 1;
    if (nextIdx >= steps.length) {
      await stopTour();
      return;
    }
    setCurrentIndex(nextIdx);
    await measureStep(activeScreenKey, steps[nextIdx]);
  }, [activeScreenKey, currentIndex, measureStep, steps, stopTour]);

  const prevStep = useCallback(async () => {
    if (!activeScreenKey || currentIndex <= 0) {
      return;
    }
    const prevIdx = currentIndex - 1;
    setCurrentIndex(prevIdx);
    await measureStep(activeScreenKey, steps[prevIdx]);
  }, [activeScreenKey, currentIndex, measureStep, steps]);

  const replayCurrentScreenTour = useCallback(async () => {
    const current = currentScreenRef.current;
    if (!current) {
      return;
    }
    await startTour(current.screenKey, current.steps);
  }, [startTour]);

  const activeStep = steps[currentIndex];
  const activeTargetKey =
    isOpen && activeScreenKey && activeStep
      ? `${activeScreenKey}:${activeStep.id}`
      : null;

  return (
    <ProductTourContext.Provider
      value={{
        isOpen,
        activeScreenKey,
        steps,
        currentIndex,
        activeTargetKey,
        highlightRect,
        registerTarget,
        setCurrentScreen,
        startTour,
        replayCurrentScreenTour,
        nextStep,
        prevStep,
        stopTour,
      }}
    >
      {children}
    </ProductTourContext.Provider>
  );
}

export function useProductTour() {
  const ctx = useContext(ProductTourContext);
  if (!ctx) {
    throw new Error("useProductTour must be used inside ProductTourProvider");
  }
  return ctx;
}

export function useScreenTour({
  screenKey,
  steps,
  enabled = true,
}: {
  screenKey: string;
  steps: TourStepConfig[];
  enabled?: boolean;
}) {
  const { setCurrentScreen, startTour, isOpen } = useProductTour();
  const attemptedRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      setCurrentScreen({ screenKey, steps });
      if (!enabled || attemptedRef.current || isOpen) {
        return undefined;
      }

      let active = true;
      const timer = setTimeout(() => {
        void hasSeenScreenTour(screenKey).then((seen) => {
          if (!active || seen) {
            return;
          }
          attemptedRef.current = true;
          void startTour(screenKey, steps);
        });
      }, 450);

      return () => {
        active = false;
        clearTimeout(timer);
      };
    }, [enabled, isOpen, screenKey, setCurrentScreen, startTour, steps])
  );
}
