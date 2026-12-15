import { createContext, useContext } from "react";

export interface ScreenScrollContextValue {
  getScrollY: () => number;
  scrollToY: (y: number) => void;
}

export const ScreenScrollContext =
  createContext<ScreenScrollContextValue | null>(null);

export function useScreenScrollContext() {
  return useContext(ScreenScrollContext);
}
