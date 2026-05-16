import Phaser from "phaser";
import "./style.css";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "./game/config/layout";
import { BootScene } from "./game/phaser/scenes/BootScene";
import { BattleScene } from "./game/phaser/scenes/BattleScene";
import { MenuScene } from "./game/phaser/scenes/MenuScene";

const syncViewportHeight = (): void => {
  const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
  document.documentElement.style.setProperty("--app-height", `${Math.round(viewportHeight)}px`);
};

syncViewportHeight();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game-root",
  width: DESIGN_WIDTH,
  height: DESIGN_HEIGHT,
  backgroundColor: "#111719",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    expandParent: true,
  },
  input: {
    activePointers: 3,
    touch: {
      capture: true,
    },
  },
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false,
  },
  scene: [BootScene, MenuScene, BattleScene],
});

const refreshViewport = (): void => {
  syncViewportHeight();
  window.requestAnimationFrame(() => game.scale.refresh());
};

window.addEventListener("resize", refreshViewport, { passive: true });
window.addEventListener("orientationchange", refreshViewport, { passive: true });
window.visualViewport?.addEventListener("resize", refreshViewport, { passive: true });
window.visualViewport?.addEventListener("scroll", refreshViewport, { passive: true });
