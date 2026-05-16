import type { AttackType, Team } from "../../types/content";
import { distance, moveToward } from "../../types/geometry";
import {
  getEnemyTeam,
  getEntityById,
  isEntityAlive,
  makeId,
  type GameState,
  type ProjectileEntity,
  type TowerEntity,
  type UnitEntity,
} from "../state";

function enemyEntities(state: GameState, team: Team): Array<UnitEntity | TowerEntity> {
  return [...state.units, ...state.towers].filter((entity) => entity.team === getEnemyTeam(team) && entity.alive);
}

function engagementDistance(attacker: UnitEntity | TowerEntity, target: UnitEntity | TowerEntity): number {
  const targetPadding = target.kind === "tower" ? target.radius : target.radius * 0.7;
  return attacker.range + targetPadding;
}

function findTargetForUnit(state: GameState, unit: UnitEntity): UnitEntity | TowerEntity | undefined {
  const enemies = enemyEntities(state, unit.team);
  const units = enemies.filter((entity): entity is UnitEntity => entity.kind === "unit");
  const towers = enemies.filter((entity): entity is TowerEntity => entity.kind === "tower");
  const inAggro = units
    .filter((entity) => distance(unit, entity) <= unit.aggroRange + entity.radius)
    .sort((a, b) => distance(unit, a) - distance(unit, b));

  if (unit.targetPreference !== "buildings" && inAggro[0]) {
    return inAggro[0];
  }

  const towerInRange = towers
    .filter((entity) => distance(unit, entity) <= engagementDistance(unit, entity))
    .sort((a, b) => {
      const laneBiasA = a.lane === unit.lane ? -80 : 0;
      const laneBiasB = b.lane === unit.lane ? -80 : 0;
      return distance(unit, a) + laneBiasA - (distance(unit, b) + laneBiasB);
    });

  if (towerInRange[0]) {
    return towerInRange[0];
  }

  return inAggro[0];
}

function findTargetForTower(state: GameState, tower: TowerEntity): UnitEntity | undefined {
  return state.units
    .filter((unit) => unit.team === getEnemyTeam(tower.team) && unit.alive)
    .filter((unit) => distance(tower, unit) <= tower.range + unit.radius)
    .sort((a, b) => distance(tower, a) - distance(tower, b))[0];
}

export function updateTargets(state: GameState): void {
  for (const unit of state.units) {
    if (!unit.alive) {
      continue;
    }
    const current = getEntityById(state, unit.targetId ?? "");
    if (isEntityAlive(current) && distance(unit, current) <= unit.aggroRange + current.radius + 40) {
      continue;
    }
    unit.targetId = findTargetForUnit(state, unit)?.id;
  }

  for (const tower of state.towers) {
    if (!tower.alive) {
      continue;
    }
    const current = getEntityById(state, tower.targetId ?? "");
    if (isEntityAlive(current) && distance(tower, current) <= tower.range + current.radius) {
      continue;
    }
    tower.targetId = findTargetForTower(state, tower)?.id;
  }
}

function applyDamage(state: GameState, target: UnitEntity | TowerEntity, amount: number): void {
  if (!target.alive) {
    return;
  }

  target.hp -= amount;
  state.events.push({ type: "damage", targetId: target.id, amount });
  if (target.hp <= 0) {
    target.hp = 0;
    target.alive = false;
    if (target.kind === "unit") {
      target.state = "death";
      target.stateTimeMs = 0;
    }
    state.events.push({ type: "death", entityId: target.id });
  }
}

function spawnProjectile(
  state: GameState,
  attacker: UnitEntity | TowerEntity,
  target: UnitEntity | TowerEntity,
  attackType: AttackType,
  splashRadius = 0,
): void {
  const projectile: ProjectileEntity = {
    id: makeId("projectile"),
    team: attacker.team,
    x: attacker.x,
    y: attacker.y - (attacker.kind === "tower" ? 56 : 18),
    targetId: target.id,
    targetPoint: { x: target.x, y: target.y - 18 },
    speed: attacker.projectileSpeed,
    damage: attacker.damage,
    radius: 12,
    attackType,
    splashRadius,
  };
  state.projectiles.push(projectile);
  state.events.push({ type: "projectileSpawned", projectileId: projectile.id });
}

function attackIfReady(state: GameState, attacker: UnitEntity | TowerEntity, deltaMs: number): void {
  const target = getEntityById(state, attacker.targetId ?? "");
  if (!isEntityAlive(target)) {
    attacker.targetId = undefined;
    return;
  }

  const targetDistance = distance(attacker, target);
  if (targetDistance > engagementDistance(attacker, target)) {
    return;
  }

  attacker.attackTimerMs += deltaMs;
  if (attacker.attackTimerMs < attacker.attackIntervalMs) {
    return;
  }

  attacker.attackTimerMs = 0;
  state.events.push({
    type: "attack",
    attackerId: attacker.id,
    targetId: target.id,
    attackType: attacker.kind === "tower" ? "tower" : attacker.attackType,
  });

  const attackType = attacker.kind === "tower" ? "tower" : attacker.attackType;
  if (attackType === "melee" || attackType === "charge") {
    applyDamage(state, target, attacker.damage);
    return;
  }

  spawnProjectile(state, attacker, target, attackType, attackType === "magic" ? 48 : 0);
}

export function updateAttacks(state: GameState, deltaMs: number): void {
  for (const unit of state.units) {
    if (unit.alive) {
      attackIfReady(state, unit, deltaMs);
    }
  }

  for (const tower of state.towers) {
    if (tower.alive) {
      attackIfReady(state, tower, deltaMs);
    }
  }
}

export function updateProjectiles(state: GameState, deltaMs: number): void {
  const dt = deltaMs / 1000;
  const projectilesToKeep: ProjectileEntity[] = [];

  for (const projectile of state.projectiles) {
    const target = getEntityById(state, projectile.targetId ?? "");
    if (isEntityAlive(target)) {
      projectile.targetPoint = { x: target.x, y: target.y - 18 };
    }

    const next = moveToward(projectile, projectile.targetPoint, projectile.speed * dt);
    projectile.x = next.x;
    projectile.y = next.y;

    if (distance(projectile, projectile.targetPoint) <= 18) {
      const directTarget = getEntityById(state, projectile.targetId ?? "");
      if (isEntityAlive(directTarget)) {
        applyDamage(state, directTarget, projectile.damage);
      }

      if (projectile.splashRadius && projectile.splashRadius > 0) {
        for (const entity of enemyEntities(state, projectile.team)) {
          if (entity.id !== directTarget?.id && distance(projectile.targetPoint, entity) <= projectile.splashRadius) {
            applyDamage(state, entity, projectile.damage * 0.42);
          }
        }
      }
      continue;
    }

    projectilesToKeep.push(projectile);
  }

  state.projectiles = projectilesToKeep;
}
