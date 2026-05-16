import Phaser from "phaser";
import { DESIGN_HEIGHT, DESIGN_WIDTH, layout } from "../../config/layout";
import type { TowerEntity } from "../../simulation/state";

export class ArenaView {
  private readonly scene: Phaser.Scene;
  private readonly terrain: Phaser.GameObjects.Graphics;
  private readonly details: Phaser.GameObjects.Graphics;
  private readonly towerImages = new Map<string, Phaser.GameObjects.Image>();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.terrain = scene.add.graphics().setDepth(0);
    this.details = scene.add.graphics().setDepth(18);
    this.drawTerrain();
    this.drawDetails();
  }

  syncTowers(towers: TowerEntity[]): void {
    const seen = new Set<string>();
    for (const tower of towers) {
      seen.add(tower.id);
      let image = this.towerImages.get(tower.id);
      if (!image) {
        const texture = `${tower.towerType === "king" ? "tower-king" : "tower-side"}-${tower.team === "ally" ? "blue" : "red"}`;
        image = this.scene.add.image(tower.x, tower.y + (tower.towerType === "king" ? 14 : 8), texture);
        image.setOrigin(0.5, 0.72);
        image.setDepth(Math.floor(tower.y - 20));
        image.setDisplaySize(tower.towerType === "king" ? 235 : 178, tower.towerType === "king" ? 270 : 214);
        this.towerImages.set(tower.id, image);
      }
      image.setAlpha(tower.alive ? 1 : 0.45);
      image.setDepth(Math.floor(tower.y - 20));
    }

    for (const [id, image] of this.towerImages) {
      if (!seen.has(id)) {
        image.destroy();
        this.towerImages.delete(id);
      }
    }
  }

  private drawTerrain(): void {
    const g = this.terrain;
    const board = layout.boardRect;
    g.clear();

    g.fillGradientStyle(0x202729, 0x202729, 0x0b0f10, 0x0b0f10, 1);
    g.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

    g.fillStyle(0x2f4334, 1);
    g.fillRoundedRect(board.x - 34, board.y - 34, board.w + 68, board.h + 74, 24);
    g.lineStyle(14, 0x7e745f, 1);
    g.strokeRoundedRect(board.x - 28, board.y - 28, board.w + 56, board.h + 62, 24);
    g.lineStyle(5, 0x25201a, 0.85);
    g.strokeRoundedRect(board.x - 12, board.y - 12, board.w + 24, board.h + 30, 18);

    g.fillStyle(0x78a84e, 1);
    g.fillRect(board.x, board.y, board.w, board.h);

    const tile = 72;
    for (let y = board.y; y < board.y + board.h; y += tile) {
      for (let x = board.x; x < board.x + board.w; x += tile) {
        const even = (Math.floor((x - board.x) / tile) + Math.floor((y - board.y) / tile)) % 2 === 0;
        g.fillStyle(even ? 0x82b457 : 0x70a04b, 0.34);
        g.fillRect(x, y, tile, tile);
      }
    }

    this.drawPath(layout.leftLanePath.map((point) => [point.x, point.y] as const));
    this.drawPath(layout.rightLanePath.map((point) => [point.x, point.y] as const));
    this.drawRiver();
    this.drawBridge(layout.leftBridgeRect);
    this.drawBridge(layout.rightBridgeRect);

    g.fillStyle(0x5f6f46, 0.45);
    g.fillRect(board.x, layout.riverRect.y - 16, board.w, 16);
    g.fillRect(board.x, layout.riverRect.y + layout.riverRect.h, board.w, 16);
  }

  private drawPath(points: readonly (readonly [number, number])[]): void {
    const g = this.terrain;
    g.lineStyle(64, 0x82765e, 1);
    for (let i = 0; i < points.length - 1; i += 1) {
      g.lineBetween(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
    }
    g.lineStyle(52, 0xb7a887, 1);
    for (let i = 0; i < points.length - 1; i += 1) {
      g.lineBetween(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
    }

    for (const [x, y] of points) {
      g.fillStyle(0xd1c29e, 0.35);
      g.fillCircle(x, y, 30);
    }
  }

  private drawRiver(): void {
    const g = this.terrain;
    const river = layout.riverRect;
    g.fillGradientStyle(0x1d6f8e, 0x1d6f8e, 0x4eb8c8, 0x2d7f9c, 1);
    g.fillRect(river.x - 40, river.y, river.w + 80, river.h);

    for (let x = river.x - 20; x < river.x + river.w + 40; x += 96) {
      g.lineStyle(5, 0xd8ffff, 0.42);
      g.beginPath();
      g.moveTo(x, river.y + 26);
      g.lineTo(x + 28, river.y + 38);
      g.lineTo(x + 64, river.y + 26);
      g.strokePath();
      g.lineStyle(3, 0xb2f3ff, 0.32);
      g.lineBetween(x + 8, river.y + 74, x + 78, river.y + 62);
    }

    for (let x = river.x + 14; x < river.x + river.w; x += 118) {
      g.fillStyle(0x8d8976, 1);
      g.fillEllipse(x, river.y + 6, 38, 18);
      g.fillEllipse(x + 54, river.y + river.h - 4, 44, 20);
    }
  }

  private drawBridge(rect: { x: number; y: number; w: number; h: number }): void {
    const g = this.terrain;
    g.fillStyle(0x4e3826, 1);
    g.fillRoundedRect(rect.x - 10, rect.y, rect.w + 20, rect.h, 8);
    g.lineStyle(8, 0x8a6a44, 1);
    g.strokeRoundedRect(rect.x - 10, rect.y, rect.w + 20, rect.h, 8);
    for (let y = rect.y + 16; y < rect.y + rect.h; y += 24) {
      g.lineStyle(4, 0x271a12, 0.7);
      g.lineBetween(rect.x - 4, y, rect.x + rect.w + 4, y);
      g.lineStyle(2, 0xb58a54, 0.5);
      g.lineBetween(rect.x, y + 4, rect.x + rect.w, y + 4);
    }
    g.fillStyle(0xd2ae64, 1);
    g.fillCircle(rect.x - 12, rect.y + 12, 10);
    g.fillCircle(rect.x + rect.w + 12, rect.y + 12, 10);
    g.fillCircle(rect.x - 12, rect.y + rect.h - 12, 10);
    g.fillCircle(rect.x + rect.w + 12, rect.y + rect.h - 12, 10);
  }

  private drawDetails(): void {
    const g = this.details;
    const board = layout.boardRect;
    g.clear();

    for (let i = 0; i < 90; i += 1) {
      const x = board.x + ((i * 137) % board.w);
      const y = board.y + ((i * 211) % board.h);
      if (Math.abs(y - (layout.riverRect.y + 50)) < 90) continue;
      const flower = i % 5 === 0;
      g.fillStyle(flower ? 0xd9d28a : 0x426a34, flower ? 0.76 : 0.42);
      g.fillCircle(x, y, flower ? 4 : 3);
      if (flower) {
        g.fillStyle(0xffffff, 0.5);
        g.fillCircle(x + 5, y - 1, 2);
      }
    }

    const bannerPositions = [
      [116, 164, 0x9b2e2e],
      [964, 164, 0x9b2e2e],
      [116, 1370, 0x2769bc],
      [964, 1370, 0x2769bc],
    ] as const;
    for (const [x, y, color] of bannerPositions) {
      g.lineStyle(8, 0x5a3b22, 1);
      g.lineBetween(x, y - 60, x, y + 74);
      g.fillStyle(color, 1);
      g.fillTriangle(x, y - 58, x + (x < DESIGN_WIDTH / 2 ? 54 : -54), y - 34, x, y - 8);
      g.fillStyle(0xd7b66e, 1);
      g.fillCircle(x, y - 68, 10);
    }
  }
}
