import type { Point, Rect } from "../types/geometry";

export const DESIGN_WIDTH = 1080;
export const DESIGN_HEIGHT = 2338;

export const FIELD_BASE_HUD_Y = 1486;
export const FIELD_HUD_Y = 1906;
export const FIELD_Y_SCALE = FIELD_HUD_Y / FIELD_BASE_HUD_Y;

const sy = (value: number) => Math.round(value * FIELD_Y_SCALE);
const hudY = (value: number) => FIELD_HUD_Y + (value - FIELD_BASE_HUD_Y);

export const layout = {
  boardRect: { x: 60, y: sy(64), w: 960, h: sy(1400) },
  riverRect: { x: 60, y: sy(714), w: 960, h: sy(100) },
  leftBridgeRect: { x: 260, y: sy(682), w: 120, h: sy(164) },
  rightBridgeRect: { x: 700, y: sy(682), w: 120, h: sy(164) },
  allyDeployZone: { x: 96, y: sy(828), w: 888, h: sy(600) },
  enemyDeployZone: { x: 96, y: sy(100), w: 888, h: sy(600) },
  allyKingTowerPos: { x: 540, y: sy(1310) },
  allyLeftTowerPos: { x: 295, y: sy(1130) },
  allyRightTowerPos: { x: 785, y: sy(1130) },
  enemyKingTowerPos: { x: 540, y: sy(210) },
  enemyLeftTowerPos: { x: 295, y: sy(330) },
  enemyRightTowerPos: { x: 785, y: sy(330) },
  leftLanePath: [
    { x: 295, y: sy(1260) },
    { x: 295, y: sy(930) },
    { x: 320, y: sy(764) },
    { x: 295, y: sy(540) },
    { x: 295, y: sy(330) },
  ],
  rightLanePath: [
    { x: 785, y: sy(1260) },
    { x: 785, y: sy(930) },
    { x: 760, y: sy(764) },
    { x: 785, y: sy(540) },
    { x: 785, y: sy(330) },
  ],
  cardBarRect: { x: 36, y: FIELD_HUD_Y, w: 1008, h: 378 },
  nextCardRect: { x: 74, y: hudY(1584), w: 94, h: 141 },
  activeCardRects: [
    { x: 244, y: hudY(1548), w: 136, h: 204 },
    { x: 421, y: hudY(1548), w: 136, h: 204 },
    { x: 598, y: hudY(1548), w: 136, h: 204 },
    { x: 775, y: hudY(1548), w: 136, h: 204 },
  ],
  elixirBarRect: { x: 256, y: hudY(1816), w: 650, h: 48 },
} satisfies Record<string, Rect | Point | Point[] | Rect[]>;

export type LayoutConfig = typeof layout;
