import { ELIXIR_MAX, ELIXIR_REGEN_MS } from "../../config/balance";
import type { GameState } from "../state";

export function updateElixir(state: GameState, deltaMs: number): void {
  state.allyElixirBankMs += deltaMs;
  state.enemyElixirBankMs += deltaMs;

  while (state.allyElixirBankMs >= ELIXIR_REGEN_MS) {
    state.allyElixir = Math.min(ELIXIR_MAX, state.allyElixir + 1);
    state.allyElixirBankMs -= ELIXIR_REGEN_MS;
  }

  while (state.enemyElixirBankMs >= ELIXIR_REGEN_MS) {
    state.enemyElixir = Math.min(ELIXIR_MAX, state.enemyElixir + 1);
    state.enemyElixirBankMs -= ELIXIR_REGEN_MS;
  }
}

export function getElixirProgress(state: GameState): number {
  return state.allyElixirBankMs / ELIXIR_REGEN_MS;
}
