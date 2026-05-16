import type { Point } from "./geometry";

export type Team = "ally" | "enemy";
export type Lane = "left" | "right";
export type CardKind = "unit" | "spell";
export type AttackType = "melee" | "arrow" | "magic" | "charge" | "tower";
export type TargetPreference = "nearest" | "units" | "buildings";
export type Facing = "up" | "upLeft" | "upRight" | "down" | "downLeft" | "downRight";

export type UnitDefinition = {
  id: string;
  name: string;
  maxHp: number;
  damage: number;
  range: number;
  aggroRange: number;
  speed: number;
  attackIntervalMs: number;
  projectileSpeed: number;
  attackType: AttackType;
  targetPreference: TargetPreference;
  radius: number;
  frameSize: Point;
  textureKey: string;
};

export type SpellDefinition = {
  id: string;
  name: string;
  damage: number;
  radius: number;
  durationMs: number;
  towerDamageMultiplier: number;
  maxTargets?: number;
  textureKey: string;
};

export type CardDefinition = {
  id: string;
  name: string;
  cost: number;
  kind: CardKind;
  unitId?: string;
  spellId?: string;
  cardTextureKey: string;
  iconTextureKey: string;
};

export type TowerDefinition = {
  id: "king" | "side";
  maxHp: number;
  damage: number;
  range: number;
  attackIntervalMs: number;
  projectileSpeed: number;
  radius: number;
};
