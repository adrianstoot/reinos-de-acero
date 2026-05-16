import Phaser from "phaser";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "../../config/layout";

export class MenuScene extends Phaser.Scene {
  private playButton!: Phaser.GameObjects.Container;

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

    this.createPlayButton();
  }

  private createPlayButton(): void {
    const x = DESIGN_WIDTH / 2;
    const y = DESIGN_HEIGHT - 420;
    const width = 520;
    const height = 142;

    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.45);
    shadow.fillRoundedRect(-width / 2 + 12, -height / 2 + 18, width, height, 34);

    const plate = this.add.graphics();
    this.drawButtonPlate(plate, width, height, false);

    const label = this.add
      .text(0, -4, "JUGAR", {
        fontFamily: "Arial, sans-serif",
        fontSize: "68px",
        fontStyle: "900",
        color: "#fff4c8",
        stroke: "#4a1b08",
        strokeThickness: 9,
      })
      .setOrigin(0.5);

    this.playButton = this.add.container(x, y, [shadow, plate, label]).setDepth(20).setSize(width, height);
    this.playButton.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
      Phaser.Geom.Rectangle.Contains,
    );

    this.playButton.on("pointerover", () => this.drawButtonPlate(plate, width, height, true));
    this.playButton.on("pointerout", () => this.drawButtonPlate(plate, width, height, false));
    this.playButton.on("pointerdown", () => {
      this.tweens.add({
        targets: this.playButton,
        scaleX: 0.96,
        scaleY: 0.96,
        duration: 70,
        yoyo: true,
        ease: "Quad.Out",
        onComplete: () => this.scene.start("BattleScene"),
      });
    });

    this.tweens.add({
      targets: this.playButton,
      y: y - 10,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
  }

  private drawButtonPlate(graphics: Phaser.GameObjects.Graphics, width: number, height: number, hover: boolean): void {
    graphics.clear();
    graphics.fillStyle(0x5b351b, 1);
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, 34);
    graphics.lineStyle(8, hover ? 0xfff1a8 : 0xd5ad61, 1);
    graphics.strokeRoundedRect(-width / 2 + 4, -height / 2 + 4, width - 8, height - 8, 30);
    graphics.fillGradientStyle(0xe9a837, 0xd88822, 0x9d4b15, 0x6f2c0e, 1);
    graphics.fillRoundedRect(-width / 2 + 18, -height / 2 + 18, width - 36, height - 36, 24);
    graphics.lineStyle(3, 0xfff0b7, hover ? 0.9 : 0.55);
    graphics.lineBetween(-width / 2 + 58, -height / 2 + 38, width / 2 - 58, -height / 2 + 38);
  }
}
