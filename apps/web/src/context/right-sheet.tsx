import type { ReactNode } from "react";
import { Store, useSelector } from "@tanstack/react-store";

export type RightSheetSize = "sm" | "md" | "lg" | "xl" | "full";

export type RightSheetPayload = {
  title: string;
  description?: string;
  body: ReactNode;
  size?: RightSheetSize;
  onClose?: () => void;
};

export type RightSheetState = {
  open: boolean;
  title: string;
  description?: string;
  body: ReactNode | null;
  size: RightSheetSize;
  onClose?: () => void;
};

export const rightSheetStore = new Store<RightSheetState>({
  open: false,
  title: "",
  description: undefined,
  body: null,
  size: "md",
  onClose: undefined,
});

export const rightSheetActions = {
  open(payload: RightSheetPayload) {
    rightSheetStore.setState((prev) => {
      prev.onClose?.();
      return {
        open: true,
        title: payload.title,
        description: payload.description,
        body: payload.body,
        size: payload.size ?? "md",
        onClose: payload.onClose,
      };
    });
  },
  updateBody(body: ReactNode) {
    rightSheetStore.setState((prev) => ({
      ...prev,
      body,
    }));
  },
  close() {
    rightSheetStore.setState((prev) => {
      prev.onClose?.();
      return {
        ...prev,
        open: false,
        onClose: undefined,
      };
    });
  },
  setOpen(nextOpen: boolean) {
    if (!nextOpen) {
      rightSheetActions.close();
      return;
    }
    rightSheetStore.setState((prev) => ({
      ...prev,
      open: true,
    }));
  },
};

export function useRightSheet() {
  return {
    openRightSheet: rightSheetActions.open,
    updateRightSheetBody: rightSheetActions.updateBody,
    closeRightSheet: rightSheetActions.close,
  };
}

export function useRightSheetSelector<T>(
  selector: (state: RightSheetState) => T,
): T {
  return useSelector(rightSheetStore, selector);
}
