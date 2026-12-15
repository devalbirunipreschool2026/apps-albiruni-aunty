export interface TourStepConfig {
  id: string;
  title: string;
  description: string;
  placement?: "top" | "bottom";
}

export interface TourRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TourTargetHandle {
  measure: () => Promise<TourRect | null>;
  scrollIntoView?: () => Promise<void>;
}

export interface ScreenTourRegistration {
  screenKey: string;
  steps: TourStepConfig[];
}
