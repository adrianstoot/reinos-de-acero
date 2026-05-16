import Phaser from "phaser";
import "./style.css";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "./game/config/layout";
import { BootScene } from "./game/phaser/scenes/BootScene";
import { BattleScene } from "./game/phaser/scenes/BattleScene";
import { MenuScene } from "./game/phaser/scenes/MenuScene";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game-root",
  width: DESIGN_WIDTH,
  height: DESIGN_HEIGHT,
  backgroundColor: "#111719",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false,
  },
  scene: [BootScene, MenuScene, BattleScene],
});
