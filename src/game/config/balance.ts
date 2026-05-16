import type { TowerDefinition } from "../types/content";

export const ELIXIR_MAX = 10;
export const ELIXIR_INITIAL = 5;
export const ELIXIR_REGEN_MS = 2800;
export const ENEMY_DECISION_MS = 2400;

export const towerDefinitions: Record<TowerDefinition["id"], TowerDefinition> = {
  king: {
    id: "king",
    maxHp: 2600,
    damage: 95,
    range: 390,
    attackIntervalMs: 1150,
    projectileSpeed: 680,
    radius: 214,
  },
  side: {
    id: "side",
    maxHp: 1450,
    damage: 70,
    range: 350,
    attackIntervalMs: 1050,
    projectileSpeed: 720,
    radius: 172,
  },
};
