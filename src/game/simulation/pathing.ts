import { layout } from "../config/layout";
import type { Lane, Team } from "../types/content";
import type { Point } from "../types/geometry";

export function laneFromX(x: number): Lane {
  return x < 540 ? "left" : "right";
}

export function getLanePath(team: Team, lane: Lane): Point[] {
  const path = lane === "left" ? layout.leftLanePath : layout.rightLanePath;
  return team === "ally" ? path.map((point) => ({ ...point })) : [...path].reverse().map((point) => ({ ...point }));
}

export function getStartingWaypointIndex(team: Team, path: Point[], y: number): number {
  if (team === "ally") {
    const next = path.findIndex((point) => point.y < y - 10);
    return next >= 0 ? next : path.length - 1;
  }
  const next = path.findIndex((point) => point.y > y + 10);
  return next >= 0 ? next : path.length - 1;
}
