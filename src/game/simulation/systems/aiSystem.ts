import { ENEMY_DECISION_MS } from "../../config/balance";
import { layout } from "../../config/layout";
import { cardById, defaultDeck } from "../../content/cards";
import { clamp } from "../../types/geometry";
import type { GameState } from "../state";
import { playCard } from "./cardSystem";

function findSpellPoint(state: GameState): { x: number; y: number } | undefined {
  const allyUnits = state.units.filter((unit) => unit.team === "ally" && unit.alive);
  if (allyUnits.length < 2) {
    return undefined;
  }

  const candidates = allyUnits
    .map((unit) => ({
      x: unit.x,
      y: unit.y,
      score: allyUnits.filter((other) => Math.hypot(other.x - unit.x, other.y - unit.y) < 170).length,
    }))
    .sort((a, b) => b.score - a.score);

  const best = candidates[0];
  if (!best || best.score < 2) {
    return undefined;
  }

  return {
    x: clamp(best.x, layout.boardRect.x + 80, layout.boardRect.x + layout.boardRect.w - 80),
    y: clamp(best.y, layout.boardRect.y + 80, layout.boardRect.y + layout.boardRect.h - 80),
  };
}

export function updateEnemyAi(state: GameState, deltaMs: number): void {
  if (state.phase !== "playing") {
    return;
  }

  state.enemyDecisionMs += deltaMs;
  if (state.enemyDecisionMs < ENEMY_DECISION_MS) {
    return;
  }

  state.enemyDecisionMs = 0;
  const affordable = defaultDeck
    .map((id) => cardById[id])
    .filter((card) => card.cost <= state.enemyElixir)
    .filter(Boolean);

  if (affordable.length === 0) {
    return;
  }

  const spellPoint = findSpellPoint(state);
  const spellCard = affordable.find((card) => card.kind === "spell" && spellPoint);
  if (spellCard && spellPoint && Math.random() > 0.45) {
    playCard(state, "enemy", spellCard.id, spellPoint);
    return;
  }

  const units = affordable.filter((card) => card.kind === "unit");
  const card = units[(state.enemyDeckIndex + Math.floor(Math.random() * Math.max(1, units.length))) % units.length];
  state.enemyDeckIndex += 1;

  if (!card) {
    return;
  }

  const laneX = Math.random() > 0.5 ? 295 : 785;
  const spread = (Math.random() - 0.5) * 88;
  playCard(state, "enemy", card.id, {
    x: laneX + spread,
    y: layout.enemyDeployZone.y + layout.enemyDeployZone.h * (0.48 + Math.random() * 0.16),
  });
}
