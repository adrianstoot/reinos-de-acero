import { layout } from "../config/layout";
import { towerDefinitions } from "../config/balance";
import { defaultDeck } from "../content/cards";
import type { AttackType, Facing, Lane, TargetPreference, Team } from "../types/content";
import type { Point } from "../types/geometry";

export type EntityId = string;
export type UnitState = "spawn" | "idle" | "walk" | "attack" | "hit" | "death";
export type GamePhase = "playing" | "victory" | "defeat";

export type UnitEntity = {
  kind: "unit";
  id: EntityId;
  team: Team;
  unitId: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  radius: number;
  lane: Lane;
  path: Point[];
  waypointIndex: number;
  speed: number;
  damage: number;
  range: number;
  aggroRange: number;
  attackIntervalMs: number;
  attackTimerMs: number;
  projectileSpeed: number;
  attackType: AttackType;
  targetPreference: TargetPreference;
  targetId?: EntityId;
  state: UnitState;
  stateTimeMs: number;
  facing: Facing;
  alive: boolean;
};

export type TowerEntity = {
  kind: "tower";
  id: EntityId;
  team: Team;
  towerType: "king" | "side";
  lane?: Lane;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  radius: number;
  damage: number;
  range: number;
  attackIntervalMs: number;
  attackTimerMs: number;
  projectileSpeed: number;
  targetId?: EntityId;
  alive: boolean;
};

export type ProjectileEntity = {
  id: EntityId;
  team: Team;
  x: number;
  y: number;
  targetId?: EntityId;
  targetPoint: Point;
  speed: number;
  damage: number;
  radius: number;
  attackType: AttackType;
  splashRadius?: number;
};

export type SpellFxEntity = {
  id: EntityId;
  spellId: string;
  team: Team;
  x: number;
  y: number;
  radius: number;
  elapsedMs: number;
  durationMs: number;
};

export type HandState = {
  active: string[];
  next: string;
  drawIndex: number;
};

export type GameEvent =
  | { type: "unitSpawned"; unitId: EntityId }
  | { type: "attack"; attackerId: EntityId; targetId: EntityId; attackType: AttackType }
  | { type: "damage"; targetId: EntityId; amount: number }
  | { type: "death"; entityId: EntityId }
  | { type: "projectileSpawned"; projectileId: EntityId }
  | { type: "spellCast"; spellFxId: EntityId; spellId: string; team: Team; x: number; y: number; radius: number }
  | { type: "cardDenied"; reason: "elixir" | "placement" }
  | { type: "phaseChanged"; phase: GamePhase };

export type GameState = {
  phase: GamePhase;
  timeMs: number;
  allyElixir: number;
  enemyElixir: number;
  allyElixirBankMs: number;
  enemyElixirBankMs: number;
  allyHand: HandState;
  enemyDeckIndex: number;
  enemyDecisionMs: number;
  units: UnitEntity[];
  towers: TowerEntity[];
  projectiles: ProjectileEntity[];
  spellFx: SpellFxEntity[];
  events: GameEvent[];
};

let nextEntity = 0;

export function makeId(prefix: string): EntityId {
  nextEntity += 1;
  return `${prefix}-${nextEntity}`;
}

export function resetEntityIds(): void {
  nextEntity = 0;
}

export function createInitialHand(): HandState {
  return {
    active: defaultDeck.slice(0, 4),
    next: defaultDeck[4],
    drawIndex: 5,
  };
}

function createTower(
  id: string,
  team: Team,
  towerType: "king" | "side",
  pos: Point,
  lane?: Lane,
): TowerEntity {
  const def = towerDefinitions[towerType];
  return {
    kind: "tower",
    id,
    team,
    towerType,
    lane,
    x: pos.x,
    y: pos.y,
    hp: def.maxHp,
    maxHp: def.maxHp,
    radius: def.radius,
    damage: def.damage,
    range: def.range,
    attackIntervalMs: def.attackIntervalMs,
    attackTimerMs: def.attackIntervalMs * 0.45,
    projectileSpeed: def.projectileSpeed,
    alive: true,
  };
}

export function createInitialState(): GameState {
  resetEntityIds();
  return {
    phase: "playing",
    timeMs: 0,
    allyElixir: 5,
    enemyElixir: 5,
    allyElixirBankMs: 0,
    enemyElixirBankMs: 0,
    allyHand: createInitialHand(),
    enemyDeckIndex: 0,
    enemyDecisionMs: 700,
    units: [],
    towers: [
      createTower("enemy-king", "enemy", "king", layout.enemyKingTowerPos),
      createTower("enemy-left-tower", "enemy", "side", layout.enemyLeftTowerPos, "left"),
      createTower("enemy-right-tower", "enemy", "side", layout.enemyRightTowerPos, "right"),
      createTower("ally-king", "ally", "king", layout.allyKingTowerPos),
      createTower("ally-left-tower", "ally", "side", layout.allyLeftTowerPos, "left"),
      createTower("ally-right-tower", "ally", "side", layout.allyRightTowerPos, "right"),
    ],
    projectiles: [],
    spellFx: [],
    events: [],
  };
}

export function getEnemyTeam(team: Team): Team {
  return team === "ally" ? "enemy" : "ally";
}

export function getEntityById(state: GameState, id: EntityId): UnitEntity | TowerEntity | undefined {
  return state.units.find((unit) => unit.id === id) ?? state.towers.find((tower) => tower.id === id);
}

export function isEntityAlive(entity: UnitEntity | TowerEntity | undefined): entity is UnitEntity | TowerEntity {
  return Boolean(entity && entity.alive && entity.hp > 0);
}

export function getKingTower(state: GameState, team: Team): TowerEntity | undefined {
  return state.towers.find((tower) => tower.team === team && tower.towerType === "king");
}
