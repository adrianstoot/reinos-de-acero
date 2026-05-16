import { layout } from "../../config/layout";
import { cardById, defaultDeck, spellDefinitions, unitDefinitions } from "../../content/cards";
import type { CardDefinition, Team } from "../../types/content";
import type { Point } from "../../types/geometry";
import { rectContains } from "../../types/geometry";
import { resolveFacing } from "../direction";
import { getLanePath, getStartingWaypointIndex, laneFromX } from "../pathing";
import { makeId, type GameState, type HandState, type UnitEntity } from "../state";
import { applySpell } from "./spellSystem";

export type PlayCardResult =
  | { ok: true; card: CardDefinition }
  | { ok: false; reason: "elixir" | "placement" };

export function cycleHand(hand: HandState, playedIndex: number): void {
  hand.active[playedIndex] = hand.next;
  hand.next = defaultDeck[hand.drawIndex % defaultDeck.length];
  hand.drawIndex += 1;
}

export function isPlacementValid(card: CardDefinition, team: Team, point: Point): boolean {
  if (team === "enemy") {
    return rectContains(layout.enemyDeployZone, point);
  }
  if (card.kind === "spell") {
    return rectContains(layout.boardRect, point);
  }
  return rectContains(layout.allyDeployZone, point);
}

export function getElixirForTeam(state: GameState, team: Team): number {
  return team === "ally" ? state.allyElixir : state.enemyElixir;
}

export function spendElixir(state: GameState, team: Team, amount: number): void {
  if (team === "ally") {
    state.allyElixir -= amount;
  } else {
    state.enemyElixir -= amount;
  }
}

export function createUnitFromCard(state: GameState, team: Team, card: CardDefinition, point: Point): UnitEntity {
  if (!card.unitId) {
    throw new Error(`Card ${card.id} has no unit definition.`);
  }

  const def = unitDefinitions[card.unitId];
  const lane = laneFromX(point.x);
  const path = getLanePath(team, lane);
  const waypointIndex = getStartingWaypointIndex(team, path, point.y);
  const nextPoint = path[waypointIndex] ?? point;

  return {
    kind: "unit",
    id: makeId("unit"),
    team,
    unitId: def.id,
    x: point.x,
    y: point.y,
    hp: def.maxHp,
    maxHp: def.maxHp,
    radius: def.radius,
    lane,
    path,
    waypointIndex,
    speed: def.speed,
    damage: def.damage,
    range: def.range,
    aggroRange: def.aggroRange,
    attackIntervalMs: def.attackIntervalMs,
    attackTimerMs: def.attackIntervalMs * 0.4,
    projectileSpeed: def.projectileSpeed,
    attackType: def.attackType,
    targetPreference: def.targetPreference,
    state: "spawn",
    stateTimeMs: 0,
    facing: resolveFacing(point, nextPoint, team),
    alive: true,
  };
}

export function playCard(
  state: GameState,
  team: Team,
  cardId: string,
  point: Point,
  handIndex?: number,
): PlayCardResult {
  if (state.phase !== "playing") {
    return { ok: false, reason: "placement" };
  }

  const card = cardById[cardId];
  if (!card) {
    return { ok: false, reason: "placement" };
  }

  if (getElixirForTeam(state, team) < card.cost) {
    state.events.push({ type: "cardDenied", reason: "elixir" });
    return { ok: false, reason: "elixir" };
  }

  if (!isPlacementValid(card, team, point)) {
    state.events.push({ type: "cardDenied", reason: "placement" });
    return { ok: false, reason: "placement" };
  }

  spendElixir(state, team, card.cost);

  if (card.kind === "unit") {
    const unit = createUnitFromCard(state, team, card, point);
    state.units.push(unit);
    state.events.push({ type: "unitSpawned", unitId: unit.id });
  } else if (card.spellId) {
    applySpell(state, team, spellDefinitions[card.spellId], point);
  }

  if (team === "ally" && handIndex !== undefined) {
    cycleHand(state.allyHand, handIndex);
  }

  return { ok: true, card };
}
