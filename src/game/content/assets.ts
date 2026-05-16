import { cardDefinitions, unitDefinitions } from "./cards";

export const staticAssets = {
  arena: { key: "arena-bg", path: "assets/environment/arena_board.png" },
  startBackground: { key: "start-bg", path: "assets/ui/start_background.png" },
  hudSheet: { key: "hud-sheet-master", path: "assets/ui/hud_card_sheet_master.png" },
  elixirOrb: { key: "elixir-orb", path: "assets/ui/elixir_orb.png" },
  hudTray: { key: "hud-tray", path: "assets/ui/hud_tray.png", width: 1024, height: 376 },
  cardSlot: { key: "card-slot", path: "assets/ui/card_slot.png", width: 216, height: 300 },
  nextSlot: { key: "next-slot", path: "assets/ui/next_slot.png", width: 184, height: 276 },
  elixirFrame: { key: "elixir-frame", path: "assets/ui/elixir_frame.png", width: 754, height: 78 },
  deployRing: { key: "deploy-ring", path: "assets/ui/deploy_ring.png", width: 256, height: 256 },
  victoryBanner: { key: "banner-victory", path: "assets/ui/banner_victory.png", width: 768, height: 280 },
  defeatBanner: { key: "banner-defeat", path: "assets/ui/banner_defeat.png", width: 768, height: 280 },
  towers: [
    { key: "tower-king-blue", path: "assets/environment/tower_king_blue.svg" },
    { key: "tower-king-red", path: "assets/environment/tower_king_red.svg" },
    { key: "tower-side-blue", path: "assets/environment/tower_side_blue.svg" },
    { key: "tower-side-red", path: "assets/environment/tower_side_red.svg" },
  ],
};

export const cardAssets = cardDefinitions.map((card) => ({
  key: card.cardTextureKey,
  path: `assets/cards/card_${card.id}_full.png`,
  type: "image",
}));

export const unitAssets = Object.values(unitDefinitions).map((unit) => ({
  key: unit.textureKey,
  path: `assets/sprites/unit_${unit.id}_idle_0.png`,
  width: unit.frameSize.x,
  height: unit.frameSize.y,
}));

export const unitFrameAssets = Object.values(unitDefinitions).flatMap((unit) => {
  const states = [
    ["idle", 2],
    ["walk", 4],
    ["attack", 4],
    ["hit", 1],
    ["death", 4],
    ["spawn", 3],
  ] as const;
  const facings = ["up", "upLeft", "upRight", "down", "downLeft", "downRight"] as const;

  return states.flatMap(([state, frames]) =>
    facings.flatMap((facing) =>
      Array.from({ length: frames }, (_, frame) => ({
        key: `${unit.textureKey}-${state}-${frame}-${facing}`,
        path: `assets/sprites/unit_${unit.id}_${state}_${frame}_${facing}.png`,
        width: unit.frameSize.x,
        height: unit.frameSize.y,
      })),
    ),
  );
});

export const spellIconAssets = [
  { key: "spell-arrows-icon", path: "assets/fx/spell_arrows_icon.png" },
  { key: "spell-lightning-icon", path: "assets/fx/spell_lightning_icon.png" },
  { key: "spell-fireball-icon", path: "assets/fx/spell_fireball_icon.png" },
];

export const fxFrameAssets = ["impact", "spawn", "death", "victory", "lightning", "fireball", "arrows"].flatMap(
  (type) =>
    Array.from({ length: 6 }, (_, frame) => ({
      key: `fx-${type}-${frame}`,
      path: `assets/fx/fx_${type}_${frame}.png`,
      width: 256,
      height: 256,
    })),
);
