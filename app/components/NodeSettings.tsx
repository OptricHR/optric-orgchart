"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type NodeField =
  | "photo"
  | "title"
  | "entity"
  | "fte"
  | "email"
  | "phone"
  | "department"
  | "location"
  | "startDate"
  | "manager";

export type NodeSettings = Record<NodeField, boolean>;

export const NODE_FIELD_LABELS: Record<NodeField, string> = {
  photo: "Photo",
  title: "Title",
  entity: "Entity",
  fte: "FTE rollup",
  email: "Email",
  phone: "Phone",
  department: "Department",
  location: "Location",
  startDate: "Start date",
  manager: "Manager ID",
};

export const NODE_FIELD_ORDER: NodeField[] = [
  "photo",
  "title",
  "entity",
  "fte",
  "email",
  "department",
  "phone",
  "location",
  "startDate",
  "manager",
];

const DEFAULTS: NodeSettings = {
  photo: true,
  title: true,
  entity: true,
  fte: true,
  email: false,
  phone: false,
  department: false,
  location: false,
  startDate: false,
  manager: false,
};

const STORAGE_KEY = "optrec.nodeSettings.v1";

interface ContextValue {
  settings: NodeSettings;
  setField: (field: NodeField, value: boolean) => void;
  reset: () => void;
}

const NodeSettingsContext = createContext<ContextValue | null>(null);

export function NodeSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<NodeSettings>(DEFAULTS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<NodeSettings>;
      setSettings((prev) => ({ ...prev, ...parsed }));
    } catch {
      // ignore corrupt storage
    }
  }, []);

  const setField = useCallback((field: NodeField, value: boolean) => {
    setSettings((prev) => {
      const next = { ...prev, [field]: value };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setSettings(DEFAULTS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<ContextValue>(
    () => ({ settings, setField, reset }),
    [settings, setField, reset],
  );

  return (
    <NodeSettingsContext.Provider value={value}>
      {children}
    </NodeSettingsContext.Provider>
  );
}

export function useNodeSettings(): NodeSettings {
  const ctx = useContext(NodeSettingsContext);
  return ctx?.settings ?? DEFAULTS;
}

export function useNodeSettingsActions() {
  const ctx = useContext(NodeSettingsContext);
  if (!ctx) {
    throw new Error("useNodeSettingsActions must be used inside NodeSettingsProvider");
  }
  return { setField: ctx.setField, reset: ctx.reset };
}
