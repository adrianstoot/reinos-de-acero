import Phaser from "phaser";
import { ELIXIR_MAX } from "../../config/balance";
import { DESIGN_HEIGHT, DESIGN_WIDTH, FIELD_Y_SCALE, layout } from "../../config/layout";
import { cardById } from "../../content/cards";
import type { Point } from "../../types/geometry";
import { centerOf, clamp, distance, rectContains } from "../../types/geometry";
import { getElixirProgress } from "../../simulation/systems/elixirSystem";
import { createUnitFromCard, isPlacementValid, playCard } from "../../simulation/systems/cardSystem";
import {
  createInitialState,
  getEntityById,
  type GameEvent,
  type GamePhase,
  type GameState,
  type ProjectileEntity,
} from "../../simulation/state";
import { updateSimulation } from "../../simulation/simulation";
import { UnitView } from "../view/objects/UnitView";

type DragState = {
  cardIndex: number;
  cardId: string;
  start: Point;
  active: boolean;
};

export class BattleScene extends Phaser.Scene {
  private state: GameState = createInitialState();
  private uiBase!: Phaser.GameObjects.Graphics;
  private uiOverlay!: Phaser.GameObjects.Graphics;
  private previewGraphics!: Phaser.GameObjects.Graphics;
  private towerGraphics = new Map<string, Phaser.GameObjects.Graphics>();
  private projectileGraphics = new Map<string, Phaser.GameObjects.Graphics>();
  private unitViews = new Map<string, UnitView>();
  private cardImages: Phaser.GameObjects.Image[] = [];
  private nextCardImage!: Phaser.GameObjects.Image;
  private elixirText!: Phaser.GameObjects.Text;
  private phaseBanner!: Phaser.GameObjects.Image;
  private selectedCardIndex: number | undefined;
  private dragState: DragState | undefined;
  private previewImage: Phaser.GameObjects.Image | undefined;
  private deniedFlashMs = 0;

  constructor() {
    super("BattleScene");
  }

  create(): void {
    this.state = createInitialState();
    this.add
      .image(DESIGN_WIDTH / 2, layout.cardBarRect.y / 2, "arena-bg")
      .setDisplaySize(DESIGN_WIDTH, layout.cardBarRect.y)
      .setDepth(0);

    this.uiBase = this.add.graphics().setDepth(2000);
    this.uiOverlay = this.add.graphics().setDepth(2040);
    this.previewGraphics = this.add.graphics().setDepth(1900);
    this.createHudObjects();
    this.registerInput();
    this.seedPlacementQa();
    this.drawUi();
  }

  update(_time: number, deltaMs: number): void {
    updateSimulation(this.state, deltaMs);
    this.deniedFlashMs = Math.max(0, this.deniedFlashMs - deltaMs);
    this.processEvents(this.state.events);
    this.syncUnits(deltaMs);
    this.syncProjectiles();
    this.drawTowerBars();
    this.drawUi();
  }

  private createHudObjects(): void {
    const barCenter = centerOf(layout.cardBarRect);
    this.add
      .image(barCenter.x, barCenter.y + 2, "hud-tray")
      .setDisplaySize(layout.cardBarRect.w, layout.cardBarRect.h)
      .setDepth(1985);

    const nextCenter = centerOf(layout.nextCardRect);

    for (const rect of layout.activeCardRects) {
      const c = centerOf(rect);
      const image = this.add.image(c.x, c.y, "card-archer").setDisplaySize(rect.w, rect.h).setDepth(2020);
      this.cardImages.push(image);
    }

    this.nextCardImage = this.add.image(nextCenter.x, nextCenter.y, "card-guard");
    this.nextCardImage.setDisplaySize(layout.nextCardRect.w, layout.nextCardRect.h).setDepth(2020);

    this.elixirText = this.add
      .text(layout.elixirBarRect.x - 76, layout.elixirBarRect.y + 21, "5", {
        fontFamily: "Arial, sans-serif",
        fontSize: "48px",
        fontStyle: "900",
        color: "#fff4ff",
        stroke: "#4c1667",
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(2050);

    this.phaseBanner = this.add
      .image(DESIGN_WIDTH / 2, 878, "banner-victory")
      .setDisplaySize(700, 256)
      .setDepth(2600)
      .setScale(0.7)
      .setAlpha(0);
  }

  private registerInput(): void {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      const point = this.pointerPoint(pointer);
      const cardIndex = this.findCardIndex(point);

      if (cardIndex !== undefined) {
        const cardId = this.state.allyHand.active[cardIndex];
        const card = cardById[cardId];
        if (this.state.allyElixir < card.cost) {
          this.flashDenied();
          return;
        }
        this.selectedCardIndex = cardIndex;
        this.dragState = { cardIndex, cardId, start: point, active: false };
        this.updatePreview(point);
        return;
      }

      if (this.selectedCardIndex !== undefined) {
        this.tryDeploy(this.selectedCardIndex, point);
      }
    });

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      const point = this.pointerPoint(pointer);
      if (this.dragState) {
        if (distance(point, this.dragState.start) > 14) {
          this.dragState.active = true;
        }
        this.updatePreview(point);
      } else if (this.selectedCardIndex !== undefined) {
        this.updatePreview(point);
      }
    });

    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => {
      const point = this.pointerPoint(pointer);
      if (this.dragState?.active) {
        this.tryDeploy(this.dragState.cardIndex, point);
      }
      this.dragState = undefined;
      if (this.selectedCardIndex === undefined) {
        this.clearPreview();
      }
    });
  }

  private seedPlacementQa(): void {
    if (!globalThis.location?.hash.includes("qa-placement")) {
      return;
    }

    const allyLancer = createUnitFromCard(this.state, "ally", cardById.lancer, {
      x: layout.enemyLeftTowerPos.x,
      y: layout.enemyLeftTowerPos.y + 268,
    });
    allyLancer.state = "attack";
    allyLancer.stateTimeMs = 320;
    allyLancer.targetId = "enemy-left-tower";

    const enemyGuard = createUnitFromCard(this.state, "enemy", cardById.guard, {
      x: layout.allyRightTowerPos.x,
      y: layout.allyRightTowerPos.y - 268,
    });
    enemyGuard.state = "attack";
    enemyGuard.stateTimeMs = 320;
    enemyGuard.targetId = "ally-right-tower";

    const allyArcher = createUnitFromCard(this.state, "ally", cardById.archer, {
      x: layout.rightLanePath[2].x + 18,
      y: layout.rightLanePath[2].y + 156,
    });
    allyArcher.state = "walk";
    allyArcher.stateTimeMs = 320;

    this.state.units.push(allyLancer, enemyGuard, allyArcher);
  }

  private pointerPoint(pointer: Phaser.Input.Pointer): Point {
    const bounds = this.game.canvas.getBoundingClientRect();
    const event = pointer.event as PointerEvent | TouchEvent | undefined;
    const source =
      event && "changedTouches" in event && event.changedTouches.length > 0 ? event.changedTouches[0] : event;
    const clientX = source && "clientX" in source ? source.clientX : pointer.x;
    const clientY = source && "clientY" in source ? source.clientY : pointer.y;

    return {
      x: ((clientX - bounds.left) / bounds.width) * DESIGN_WIDTH,
      y: ((clientY - bounds.top) / bounds.height) * DESIGN_HEIGHT,
    };
  }

  private findCardIndex(point: Point): number | undefined {
    const index = layout.activeCardRects.findIndex((rect) => rectContains(rect, point));
    return index >= 0 ? index : undefined;
  }

  private tryDeploy(cardIndex: number, point: Point): void {
    const cardId = this.state.allyHand.active[cardIndex];
    const result = playCard(this.state, "ally", cardId, point, cardIndex);
    if (result.ok) {
      this.selectedCardIndex = undefined;
      this.clearPreview();
      this.cameras.main.shake(70, 0.0012);
      return;
    }

    this.flashDenied();
  }

  private flashDenied(): void {
    this.deniedFlashMs = 190;
    this.cameras.main.shake(80, 0.001);
  }

  private updatePreview(point: Point): void {
    const selected = this.selectedCardIndex;
    if (selected === undefined) {
      this.clearPreview();
      return;
    }

    const cardId = this.state.allyHand.active[selected];
    const card = cardById[cardId];
    const valid = isPlacementValid(card, "ally", point) && this.state.allyElixir >= card.cost;
    const color = valid ? 0x61e391 : 0xf15f5f;

    this.previewGraphics.clear();
    this.previewGraphics.lineStyle(4, color, 0.88);
    this.previewGraphics.fillStyle(color, 0.12);

    if (card.kind === "spell" && card.spellId) {
      const radius = card.spellId === "lightning" ? 220 : card.spellId === "arrows" ? 175 : 155;
      this.previewGraphics.fillCircle(point.x, point.y, radius);
      this.previewGraphics.strokeCircle(point.x, point.y, radius);
      this.setPreviewImage(card.iconTextureKey, point, 84, 84, 0.64);
    } else {
      this.previewGraphics.fillCircle(point.x, point.y, 54);
      this.previewGraphics.strokeCircle(point.x, point.y, 54);
      this.setPreviewImage(card.iconTextureKey, point, 118, 118, 0.58);
    }
  }

  private setPreviewImage(texture: string, point: Point, w: number, h: number, alpha: number): void {
    if (!this.previewImage) {
      this.previewImage = this.add.image(point.x, point.y, texture).setDepth(1910);
    }
    this.previewImage.setTexture(texture);
    this.previewImage.setPosition(point.x, point.y);
    this.previewImage.setDisplaySize(w, h);
    this.previewImage.setAlpha(alpha);
    this.previewImage.setVisible(true);
  }

  private clearPreview(): void {
    this.previewGraphics.clear();
    this.previewImage?.setVisible(false);
  }

  private processEvents(events: GameEvent[]): void {
    for (const event of events) {
      if (event.type === "attack") {
        this.unitViews.get(event.attackerId)?.playAttack();
      } else if (event.type === "unitSpawned") {
        const entity = getEntityById(this.state, event.unitId);
        if (entity) {
          this.playFxSequence("spawn", entity.x, entity.y, 150, 360, 1810);
        }
      } else if (event.type === "damage") {
        this.unitViews.get(event.targetId)?.playHit();
        const entity = getEntityById(this.state, event.targetId);
        if (entity) {
          this.playFxSequence("impact", entity.x, entity.y - entity.radius * 0.45, 116, 210, 2300);
        }
      } else if (event.type === "death") {
        const entity = getEntityById(this.state, event.entityId);
        if (entity) {
          this.playFxSequence("death", entity.x, entity.y + 18, entity.kind === "tower" ? 250 : 150, 520, 1840);
        }
        this.unitViews.get(event.entityId)?.playDeath();
      } else if (event.type === "spellCast") {
        this.createSpellEffect(event.spellId, event.x, event.y, event.radius);
      } else if (event.type === "phaseChanged") {
        this.showPhase(event.phase);
      } else if (event.type === "cardDenied") {
        this.flashDenied();
      }
    }
  }

  private syncUnits(deltaMs: number): void {
    const seen = new Set<string>();
    for (const unit of this.state.units) {
      seen.add(unit.id);
      let view = this.unitViews.get(unit.id);
      if (!view) {
        view = new UnitView(this, unit);
        this.unitViews.set(unit.id, view);
      }
      view.update(unit, deltaMs);
    }

    for (const [id, view] of this.unitViews) {
      if (!seen.has(id)) {
        view.destroy();
        this.unitViews.delete(id);
      }
    }
  }

  private syncProjectiles(): void {
    const seen = new Set<string>();
    for (const projectile of this.state.projectiles) {
      seen.add(projectile.id);
      let graphics = this.projectileGraphics.get(projectile.id);
      if (!graphics) {
        graphics = this.add.graphics().setDepth(1740);
        this.projectileGraphics.set(projectile.id, graphics);
      }
      this.drawProjectile(graphics, projectile);
    }

    for (const [id, graphics] of this.projectileGraphics) {
      if (!seen.has(id)) {
        graphics.destroy();
        this.projectileGraphics.delete(id);
      }
    }
  }

  private drawProjectile(graphics: Phaser.GameObjects.Graphics, projectile: ProjectileEntity): void {
    graphics.clear();
    const color =
      projectile.attackType === "magic" ? 0x9b72ff : projectile.attackType === "tower" ? 0xffd37a : 0xe8e0c8;
    graphics.lineStyle(projectile.attackType === "arrow" ? 5 : 3, color, 0.95);
    graphics.fillStyle(color, 0.95);
    if (projectile.attackType === "arrow") {
      graphics.lineBetween(projectile.x - 18, projectile.y + 10, projectile.x + 18, projectile.y - 10);
      graphics.fillTriangle(projectile.x + 18, projectile.y - 10, projectile.x + 5, projectile.y - 4, projectile.x + 11, projectile.y + 6);
    } else {
      graphics.fillCircle(projectile.x, projectile.y, projectile.attackType === "magic" ? 15 : 10);
      graphics.lineStyle(2, 0xffffff, 0.45);
      graphics.strokeCircle(projectile.x, projectile.y, projectile.attackType === "magic" ? 24 : 17);
    }
  }

  private drawTowerBars(): void {
    for (const tower of this.state.towers) {
      let graphics = this.towerGraphics.get(tower.id);
      if (!graphics) {
        graphics = this.add.graphics().setDepth(1830);
        this.towerGraphics.set(tower.id, graphics);
      }
      graphics.clear();
      const yOffset = Math.round((tower.towerType === "king" ? 145 : 112) * FIELD_Y_SCALE);
      const width = tower.towerType === "king" ? 144 : 118;
      const pct = clamp(tower.hp / tower.maxHp, 0, 1);
      const x = tower.x - width / 2;
      const y = tower.y - yOffset;
      graphics.fillStyle(0x111111, 0.78);
      graphics.fillRoundedRect(x, y, width, 16, 7);
      graphics.fillStyle(tower.team === "ally" ? 0x38a0ff : 0xf15e5e, 0.95);
      graphics.fillRoundedRect(x + 3, y + 3, (width - 6) * pct, 10, 5);
      graphics.lineStyle(2, 0xf6deb0, 0.68);
      graphics.strokeRoundedRect(x, y, width, 16, 7);
      if (!tower.alive) {
        graphics.fillStyle(0x000000, 0.32);
        graphics.fillCircle(tower.x, tower.y - 20, tower.radius * 0.8);
      }
    }
  }

  private drawUi(): void {
    this.uiBase.clear();
    this.uiOverlay.clear();

    this.drawNextCard();
    this.drawActiveCards();
    this.drawElixir();

    if (this.selectedCardIndex !== undefined) {
      const rect = layout.activeCardRects[this.selectedCardIndex];
      this.uiOverlay.lineStyle(7, 0x7fffb3, 0.94);
      this.uiOverlay.strokeRoundedRect(rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16, 18);
    }

    if (this.deniedFlashMs > 0) {
      this.uiOverlay.fillStyle(0xd92f2f, 0.18);
      this.uiOverlay.fillRoundedRect(layout.cardBarRect.x, layout.cardBarRect.y, layout.cardBarRect.w, layout.cardBarRect.h, 22);
    }
  }

  private drawNextCard(): void {
    const nextRect = layout.nextCardRect;
    const card = cardById[this.state.allyHand.next];
    this.nextCardImage.setTexture(card.cardTextureKey);
    this.nextCardImage.setDisplaySize(nextRect.w, nextRect.h);
    this.nextCardImage.setAlpha(0.92);
    this.uiOverlay.fillStyle(0xb9c2d2, 0.8);
    this.uiOverlay.fillRoundedRect(nextRect.x + 12, nextRect.y + nextRect.h + 13, nextRect.w - 24, 8, 4);
  }

  private drawActiveCards(): void {
    for (let index = 0; index < layout.activeCardRects.length; index += 1) {
      const rect = layout.activeCardRects[index];
      const card = cardById[this.state.allyHand.active[index]];
      const affordable = this.state.allyElixir >= card.cost;
      const image = this.cardImages[index];
      image.setTexture(card.cardTextureKey);
      image.setDisplaySize(rect.w, rect.h);
      image.setAlpha(affordable ? 1 : 0.48);

      if (!affordable) {
        this.uiOverlay.fillStyle(0x060708, 0.42);
        this.uiOverlay.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 12);
      }
    }
  }

  private drawElixir(): void {
    const rect = layout.elixirBarRect;
    const whole = Math.floor(this.state.allyElixir);
    const partial = whole >= ELIXIR_MAX ? 0 : getElixirProgress(this.state);
    const fillUnits = clamp(whole + partial, 0, ELIXIR_MAX);
    const fillW = (rect.w - 12) * (fillUnits / ELIXIR_MAX);

    this.uiBase.fillStyle(0x09090d, 0.84);
    this.uiBase.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 20);
    this.uiBase.lineStyle(5, 0x6b4931, 0.92);
    this.uiBase.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 20);
    this.uiBase.lineStyle(2, 0xe5c381, 0.42);
    this.uiBase.strokeRoundedRect(rect.x + 5, rect.y + 5, rect.w - 10, rect.h - 10, 15);

    this.uiBase.fillStyle(0x9228dc, 0.95);
    this.uiBase.fillRoundedRect(rect.x + 14, rect.y + 13, Math.max(0, fillW - 16), rect.h - 26, 18);
    this.uiBase.fillStyle(0xd97cff, 0.4);
    this.uiBase.fillRoundedRect(rect.x + 16, rect.y + 16, Math.max(0, fillW - 24), 10, 8);

    for (let i = 1; i < ELIXIR_MAX; i += 1) {
      const x = rect.x + (rect.w / ELIXIR_MAX) * i;
      this.uiBase.lineStyle(2, 0x1d1f25, 0.72);
      this.uiBase.lineBetween(x, rect.y + 10, x, rect.y + rect.h - 10);
    }

    this.elixirText.setText(`${whole}`);
  }

  private createSpellEffect(spellId: string, x: number, y: number, radius: number): void {
    const type = spellId === "lightning" ? "lightning" : spellId === "fireball" ? "fireball" : "arrows";
    this.playFxSequence(type, x, y, Math.max(240, radius * 1.72), spellId === "lightning" ? 360 : 460, 2260);

    const graphics = this.add.graphics().setDepth(1850);
    const state = { t: 0 };
    const color = spellId === "lightning" ? 0x9b80ff : spellId === "fireball" ? 0xff7b32 : 0xdde8ff;

    this.tweens.add({
      targets: state,
      t: 1,
      duration: spellId === "lightning" ? 460 : 560,
      ease: "Cubic.Out",
      onUpdate: () => {
        graphics.clear();
        graphics.lineStyle(5, color, 1 - state.t * 0.65);
        graphics.fillStyle(color, 0.16 * (1 - state.t));
        graphics.fillCircle(x, y, radius * (0.18 + state.t * 0.82));
        graphics.strokeCircle(x, y, radius * (0.28 + state.t * 0.72));

        if (spellId === "lightning") {
          graphics.lineStyle(8, 0xe8ddff, 1 - state.t * 0.5);
          for (let i = 0; i < 3; i += 1) {
            const ox = (i - 1) * 52;
            graphics.lineBetween(x + ox, y - radius, x + ox * 0.2 - 24, y - 20);
            graphics.lineBetween(x + ox * 0.2 - 24, y - 20, x + ox * 0.5 + 28, y + radius * 0.45);
          }
        } else if (spellId === "arrows") {
          graphics.lineStyle(5, 0xf2ead9, 1 - state.t * 0.25);
          for (let i = 0; i < 9; i += 1) {
            const angle = (Math.PI * 2 * i) / 9;
            const sx = x + Math.cos(angle) * radius * 0.58;
            const sy = y + Math.sin(angle) * radius * 0.36 - 80 * (1 - state.t);
            graphics.lineBetween(sx - 28, sy - 36, sx + 18, sy + 24);
          }
        } else {
          graphics.fillStyle(0xffc260, 0.28 * (1 - state.t));
          graphics.fillCircle(x, y, radius * (0.65 + state.t * 0.5));
        }
      },
      onComplete: () => graphics.destroy(),
    });
  }

  private floatDamage(targetId: string, amount: number): void {
    const entity = getEntityById(this.state, targetId);
    if (!entity || amount <= 0) {
      return;
    }
    if (entity.kind === "unit") {
      return;
    }

    const text = this.add
      .text(entity.x, entity.y - entity.radius - 34, `${amount}`, {
        fontFamily: "Arial, sans-serif",
        fontSize: "28px",
        fontStyle: "900",
        color: "#fff4dc",
        stroke: "#3a1812",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(2400);

    this.tweens.add({
      targets: text,
      y: text.y - 42,
      alpha: 0,
      duration: 520,
      ease: "Quad.Out",
      onComplete: () => text.destroy(),
    });
  }

  private playFxSequence(
    type: "impact" | "spawn" | "death" | "victory" | "lightning" | "fireball" | "arrows",
    x: number,
    y: number,
    size: number,
    duration: number,
    depth: number,
  ): void {
    const image = this.add.image(x, y, `fx-${type}-0`).setDepth(depth).setDisplaySize(size, size);
    image.setBlendMode(type === "death" ? Phaser.BlendModes.NORMAL : Phaser.BlendModes.ADD);
    const state = { frame: 0 };
    this.tweens.add({
      targets: state,
      frame: 5,
      duration,
      ease: "Linear",
      onUpdate: () => {
        image.setTexture(`fx-${type}-${Math.min(5, Math.floor(state.frame))}`);
      },
      onComplete: () => image.destroy(),
    });
  }

  private showPhase(phase: GamePhase): void {
    if (phase === "playing") {
      return;
    }

    this.phaseBanner.setTexture(phase === "victory" ? "banner-victory" : "banner-defeat");
    this.phaseBanner.setAlpha(0);
    this.phaseBanner.setScale(0.65);
    this.tweens.add({
      targets: this.phaseBanner,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 320,
      ease: "Back.Out",
    });

    for (let i = 0; i < 12; i += 1) {
      this.time.delayedCall(i * 80, () => {
        this.playFxSequence(
          "victory",
          160 + Math.random() * 760,
          240 + Math.random() * 980,
          130 + Math.random() * 90,
          560,
          2550,
        );
      });
    }
  }
}
