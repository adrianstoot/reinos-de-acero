import type { Point } from "../../types/geometry";
import { distance, moveToward } from "../../types/geometry";
import { resolveFacing } from "../direction";
import {
  getEnemyTeam,
  getEntityById,
  isEntityAlive,
  type GameState,
  type TowerEntity,
  type UnitEntity,
} from "../state";

function getLaneTower(state: GameState, unit: UnitEntity): TowerEntity | undefined {
  const enemyTeam = getEnemyTeam(unit.team);
  return state.towers.find(
    (tower) => tower.team === enemyTeam && tower.towerType === "side" && tower.lane === unit.lane && tower.alive,
  );
}

function getObjectivePoint(state: GameState, unit: UnitEntity): Point {
  const target = getEntityById(state, unit.targetId ?? "");
  if (isEntityAlive(target)) {
    return target;
  }

  const laneTower = getLaneTower(state, unit);
  if (laneTower) {
    return laneTower;
  }

  const king = state.towers.find((tower) => tower.team === getEnemyTeam(unit.team) && tower.towerType === "king");
  return king ?? unit;
}

function engagementDistance(unit: UnitEntity, target: UnitEntity | TowerEntity): number {
  return unit.range + (target.kind === "tower" ? target.radius : target.radius * 0.7);
}

export function updateMovement(state: GameState, deltaMs: number): void {
  const dt = deltaMs / 1000;

  for (const unit of state.units) {
    if (!unit.alive) {
      continue;
    }

    unit.stateTimeMs += deltaMs;
    if (unit.state === "spawn" && unit.stateTimeMs > 240) {
      unit.state = "walk";
      unit.stateTimeMs = 0;
    }

    const target = getEntityById(state, unit.targetId ?? "");
    if (isEntityAlive(target) && distance(unit, target) <= engagementDistance(unit, target)) {
      unit.state = "attack";
      unit.facing = resolveFacing(unit, target, unit.team);
      continue;
    }

    const nextWaypoint = unit.path[unit.waypointIndex];
    const moveTarget = nextWaypoint ?? getObjectivePoint(state, unit);
    const before = { x: unit.x, y: unit.y };
    const moved = moveToward(unit, moveTarget, unit.speed * dt);
    unit.x = moved.x;
    unit.y = moved.y;
    unit.state = unit.state === "spawn" ? "spawn" : "walk";
    unit.facing = resolveFacing(before, moveTarget, unit.team);

    if (nextWaypoint && distance(unit, nextWaypoint) < 12) {
      unit.waypointIndex += 1;
    }
  }
}
