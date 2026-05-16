import Phaser from "phaser";
import { cardAssets, fxFrameAssets, spellIconAssets, staticAssets, unitAssets, unitFrameAssets } from "../../content/assets";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload(): void {
    this.load.image(staticAssets.arena.key, staticAssets.arena.path);
    this.load.image(staticAssets.startBackground.key, staticAssets.startBackground.path);
    this.load.image(staticAssets.hudSheet.key, staticAssets.hudSheet.path);
    this.load.image(staticAssets.elixirOrb.key, staticAssets.elixirOrb.path);
    this.load.image(staticAssets.hudTray.key, staticAssets.hudTray.path);
    this.load.image(staticAssets.cardSlot.key, staticAssets.cardSlot.path);
    this.load.image(staticAssets.nextSlot.key, staticAssets.nextSlot.path);
    this.load.image(staticAssets.elixirFrame.key, staticAssets.elixirFrame.path);
    this.load.image(staticAssets.deployRing.key, staticAssets.deployRing.path);
    this.load.image(staticAssets.victoryBanner.key, staticAssets.victoryBanner.path);
    this.load.image(staticAssets.defeatBanner.key, staticAssets.defeatBanner.path);

    for (const tower of staticAssets.towers) {
      this.load.svg(tower.key, tower.path);
    }

    for (const card of cardAssets) {
      if (card.type === "svg") {
        this.load.svg(card.key, card.path, { width: 512, height: 768 });
      } else {
        this.load.image(card.key, card.path);
      }
    }

    for (const unit of unitAssets) {
      this.load.image(unit.key, unit.path);
    }

    for (const unitFrame of unitFrameAssets) {
      this.load.image(unitFrame.key, unitFrame.path);
    }

    for (const spellIcon of spellIconAssets) {
      this.load.image(spellIcon.key, spellIcon.path);
    }

    for (const fxFrame of fxFrameAssets) {
      this.load.image(fxFrame.key, fxFrame.path);
    }
  }

  create(): void {
    this.scene.start("MenuScene");
  }
}
