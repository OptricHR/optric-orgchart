import type { Entity } from "./types";

export interface EntityStyle {
  label: string;
  band: string;
  bandHex: string;
  dot: string;
}

export const ENTITY_STYLES: Record<Entity, EntityStyle> = {
  YS: {
    label: "YS Innovation",
    band: "bg-sky-500",
    bandHex: "#0ea5e9",
    dot: "bg-sky-500",
  },
  Firefly: {
    label: "Firefly",
    band: "bg-amber-500",
    bandHex: "#f59e0b",
    dot: "bg-amber-500",
  },
  NetSpark: {
    label: "NetSpark",
    band: "bg-emerald-500",
    bandHex: "#10b981",
    dot: "bg-emerald-500",
  },
  Tellennium: {
    label: "Tellennium",
    band: "bg-violet-500",
    bandHex: "#8b5cf6",
    dot: "bg-violet-500",
  },
};
