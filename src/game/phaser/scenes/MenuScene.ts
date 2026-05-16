import Phaser from "phaser";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "../../config/layout";

export class MenuScene extends Phaser.Scene {
  private playButton: HTMLButtonElement | null = null;
  private readonly startBattle = (event?: Event): void => {
    event?.preventDefault();
    if (this.playButton?.disabled) {
      return;
    }
    if (this.playButton) {
      this.playButton.disabled = true;
    }
    this.scene.start("BattleScene");
  };

  constructor() {
    super("MenuScene");
  }

  create(): void {
    this.add.image(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2, "start-bg").setDisplaySize(DESIGN_WIDTH, DESIGN_HEIGHT);

    const shade = this.add.graphics().setDepth(5);
    shade.fillGradientStyle(0x000000, 0x000000, 0x101820, 0x101820, 0.05, 0.05, 0.72, 0.92);
    shade.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    this.add
      .text(DESIGN_WIDTH / 2, 270, "REINOS DE ACERO", {
        fontFamily: "Georgia, Times New Roman, serif",
        fontSize: "86px",
        fontStyle: "900",
        color: "#ffe7ad",
        stroke: "#24120a",
        strokeThickness: 12,
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.add
      .text(DESIGN_WIDTH / 2, 372, "ARENA TACTICA", {
        fontFamily: "Arial, sans-serif",
        fontSize: "34px",
        fontStyle: "900",
        color: "#d8f0ff",
        stroke: "#102033",
        strokeThickness: 6,
        letterSpacing: 5,
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.showDomPlayButton();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.hideDomPlayButton, this);
  }

  private showDomPlayButton(): void {
    document.body.classList.add("menu-active");
    this.playButton = document.querySelector<HTMLButtonElement>("#play-button");
    if (!this.playButton) {
      return;
    }
    this.playButton.disabled = false;
    this.playButton.addEventListener("pointerdown", this.startBattle);
    this.playButton.addEventListener("click", this.startBattle);
  }

  private hideDomPlayButton(): void {
    document.body.classList.remove("menu-active");
    if (!this.playButton) {
      return;
    }
    this.playButton.removeEventListener("pointerdown", this.startBattle);
    this.playButton.removeEventListener("click", this.startBattle);
    this.playButton.disabled = false;
    this.playButton = null;
  }
}
