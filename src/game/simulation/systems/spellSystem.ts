import type { SpellDefinition, Team } from "../../types/content";
import type { Point } from "../../types/geometry";
import { distance } from "../../types/geometry";
import { makeId, type GameState, type SpellFxEntity, type TowerEntity, type UnitEntity } from "../state";

export function applySpell(state: GameState, team: Team, spell: SpellDefinition, point: Point): void {
  const fx: SpellFxEntity = {
    id: makeId("spell"),
    spellId: spell.id,
    team,
    x: point.x,
    y: point.y,
    radius: spell.radius,
    elapsedMs: 0,
    durationMs: spell.durationMs,
  };
  state.spellFx.push(fx);
  state.events.push({
    type: "spellCast",
    spellFxId: fx.id,
    spellId: spell.id,
    team,
    x: point.x,
    y: point.y,
    radius: spell.radius,
  });

  const enemies: Array<UnitEntity | TowerEntity> = [...state.units, ...state.towers]
    .filter((entity) => entity.team !== team && entity.alive)
    .filter((entity) => distance(point, entity) <= spell.radius + entity.radius);

  const targets = spell.maxTargets
    ? enemies.sort((a, b) => b.hp / b.maxHp - a.hp / a.maxHp).slice(0, spell.maxTargets)
    : enemies;

  for (const target of targets) {
    const damage = target.kind === "tower" ? spell.damage * spell.towerDamageMultiplier : spell.damage;
    target.hp -= damage;
    state.events.push({ type: "damage", targetId: target.id, amount: damage });
    if (target.hp <= 0 && target.alive) {
      target.alive = false;
      state.events.push({ type: "death", entityId: target.id });
    }
  }
}

export function updateSpellFx(state: GameState, deltaMs: number): void {
  for (const fx of state.spellFx) {
    fx.elapsedMs += deltaMs;
  }
  state.spellFx = state.spellFx.filter((fx) => fx.elapsedMs < fx.durationMs);
}
