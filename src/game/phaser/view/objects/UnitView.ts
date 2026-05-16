import Phaser from "phaser";
import { unitDefinitions } from "../../../content/cards";
import type { UnitEntity } from "../../../simulation/state";

export class UnitView {
  readonly id: string;
  private readonly scene: Phaser.Scene;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly health: Phaser.GameObjects.Graphics;
  private walkTimeMs = 0;
  private attackTimeMs = 0;
  private hitTimeMs = 0;
  private deathStarted = false;
  private destroyed = false;

  constructor(scene: Phaser.Scene, unit: UnitEntity) {
    const def = unitDefinitions[unit.unitId];
    this.id = unit.id;
    this.scene = scene;
    this.shadow = scene.add.ellipse(unit.x, unit.y + 2, def.frameSize.x * 0.34, 10, 0x000000, 0.28);
    this.sprite = scene.add.image(unit.x, unit.y, def.textureKey);
    this.sprite.setOrigin(0.5, 0.965);
    this.sprite.setDisplaySize(def.frameSize.x, def.frameSize.y);
    this.sprite.setTint(unit.team === "enemy" ? 0xffb9ad : 0xffffff);
    this.health = scene.add.graphics();

    this.shadow.setDepth(unit.y - 2);
    this.sprite.setDepth(unit.y);
    this.health.setDepth(1800);

    scene.tweens.add({
      targets: this.sprite,
      alpha: { from: 0.25, to: 1 },
      duration: 220,
      ease: "Back.Out",
    });
  }

  playAttack(): void {
    this.attackTimeMs = 280;
  }

  playHit(): void {
    this.hitTimeMs = 150;
  }

  playDeath(): void {
    if (this.deathStarted) {
      return;
    }
    this.deathStarted = true;
    this.scene.tweens.add({
      targets: [this.sprite, this.shadow],
      alpha: 0,
      duration: 700,
      ease: "Quad.In",
      onComplete: () => this.destroy(),
    });
    this.health.clear();
  }

  update(unit: UnitEntity, deltaMs: number): void {
    const def = unitDefinitions[unit.unitId];
    this.walkTimeMs += deltaMs;
    this.attackTimeMs = Math.max(0, this.attackTimeMs - deltaMs);
    this.hitTimeMs = Math.max(0, this.hitTimeMs - deltaMs);

    if (!unit.alive) {
      const deathFrame = Math.min(3, Math.floor(unit.stateTimeMs / 145));
      this.sprite.setTexture(`${def.textureKey}-death-${deathFrame}-${unit.facing}`);
      this.sprite.setDisplaySize(def.frameSize.x, def.frameSize.y);
      this.sprite.setAngle(0);
      this.sprite.setPosition(unit.x, unit.y + deathFrame * 2);
      this.shadow.setPosition(unit.x, unit.y + 2);
      this.playDeath();
      return;
    }

    const walkBob = unit.state === "walk" ? Math.sin(this.walkTimeMs / 92) * 2.2 : 0;
    const walkTilt = unit.state === "walk" ? Math.sin(this.walkTimeMs / 118) * 1.2 : 0;
    const attackProgress = this.attackTimeMs > 0 ? 1 - this.attackTimeMs / 280 : 0;
    const attackLunge = Math.sin(Phaser.Math.Clamp(attackProgress, 0, 1) * Math.PI) * 10;
    const attackVector = this.facingVector(unit.facing);
    const spawnLift = unit.state === "spawn" ? 10 * (1 - Math.min(1, unit.stateTimeMs / 240)) : 0;

    this.sprite.setTexture(this.resolveTexture(unit));
    this.sprite.setDisplaySize(def.frameSize.x, def.frameSize.y);
    this.sprite.setPosition(unit.x + attackVector.x * attackLunge, unit.y + attackVector.y * attackLunge - walkBob - spawnLift);
    this.sprite.setAngle(walkTilt);
    this.sprite.setTint(this.hitTimeMs > 0 ? 0xffffff : unit.team === "enemy" ? 0xffb9ad : 0xffffff);
    this.sprite.setAlpha(unit.state === "spawn" ? 0.82 : 1);
    this.shadow.setPosition(unit.x, unit.y + 2);
    this.shadow.setScale(unit.unitId === "cavalry" ? 1.35 : 1, unit.state === "walk" ? 0.86 : 1);

    const depth = Math.floor(unit.y);
    this.shadow.setDepth(depth - 3);
    this.sprite.setDepth(depth);
    this.drawHealth(unit, def.frameSize.y * 0.82);
  }

  private resolveTexture(unit: UnitEntity): string {
    const def = unitDefinitions[unit.unitId];

    if (unit.state === "spawn") {
      return `${def.textureKey}-spawn-${Math.min(2, Math.floor(unit.stateTimeMs / 80))}-${unit.facing}`;
    }

    if (this.hitTimeMs > 0) {
      return `${def.textureKey}-hit-0-${unit.facing}`;
    }

    if (this.attackTimeMs > 0 || unit.state === "attack") {
      const progress = 1 - this.attackTimeMs / 280;
      return `${def.textureKey}-attack-${Phaser.Math.Clamp(Math.floor(progress * 4), 0, 3)}-${unit.facing}`;
    }

    if (unit.state === "walk") {
      return `${def.textureKey}-walk-${Math.floor(this.walkTimeMs / 88) % 4}-${unit.facing}`;
    }

    return `${def.textureKey}-idle-${Math.floor(this.walkTimeMs / 420) % 2}-${unit.facing}`;
  }

  private facingVector(facing: UnitEntity["facing"]): { x: number; y: number } {
    switch (facing) {
      case "up":
        return { x: 0, y: -1 };
      case "upLeft":
        return { x: -0.62, y: -0.78 };
      case "upRight":
        return { x: 0.62, y: -0.78 };
      case "down":
        return { x: 0, y: 1 };
      case "downLeft":
        return { x: -0.62, y: 0.78 };
      case "downRight":
        return { x: 0.62, y: 0.78 };
    }
  }

  destroy(): void {
    if (this.destroyed) {
      return;
    }
    this.destroyed = true;
    this.sprite.destroy();
    this.shadow.destroy();
    this.health.destroy();
  }

  private drawHealth(unit: UnitEntity, yOffset: number): void {
    const width = unit.unitId === "cavalry" ? 62 : 52;
    const height = 7;
    const x = unit.x - width / 2;
    const y = unit.y - yOffset;
    const pct = Phaser.Math.Clamp(unit.hp / unit.maxHp, 0, 1);
    this.health.clear();
    this.health.fillStyle(0x141414, 0.72);
    this.health.fillRoundedRect(x, y, width, height, 3);
    this.health.fillStyle(unit.team === "ally" ? 0x3f9cff : 0xf05f5f, 0.95);
    this.health.fillRoundedRect(x + 2, y + 2, (width - 4) * pct, height - 4, 2);
  }
}
