import { getKingTower, type GamePhase, type GameState } from "./state";
import { updateEnemyAi } from "./systems/aiSystem";
import { updateAttacks, updateProjectiles, updateTargets } from "./systems/combatSystem";
import { updateElixir } from "./systems/elixirSystem";
import { updateMovement } from "./systems/movementSystem";
import { updateSpellFx } from "./systems/spellSystem";

function updatePhase(state: GameState): void {
  const enemyKing = getKingTower(state, "enemy");
  const allyKing = getKingTower(state, "ally");
  let nextPhase: GamePhase = state.phase;

  if (enemyKing && !enemyKing.alive) {
    nextPhase = "victory";
  } else if (allyKing && !allyKing.alive) {
    nextPhase = "defeat";
  }

  if (nextPhase !== state.phase) {
    state.phase = nextPhase;
    state.events.push({ type: "phaseChanged", phase: nextPhase });
  }
}

export function updateSimulation(state: GameState, deltaMs: number): void {
  state.events = [];
  if (state.phase !== "playing") {
    updateSpellFx(state, deltaMs);
    return;
  }

  const cappedDelta = Math.min(deltaMs, 48);
  state.timeMs += cappedDelta;
  updateElixir(state, cappedDelta);
  updateEnemyAi(state, cappedDelta);
  updateTargets(state);
  updateMovement(state, cappedDelta);
  updateAttacks(state, cappedDelta);
  updateProjectiles(state, cappedDelta);
  updateSpellFx(state, cappedDelta);
  for (const unit of state.units) {
    if (!unit.alive) {
      unit.stateTimeMs += cappedDelta;
    }
  }
  state.units = state.units.filter((unit) => unit.alive || unit.stateTimeMs < 700);
  updatePhase(state);
}
