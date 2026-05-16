import type { Facing, Team } from "../types/content";
import type { Point } from "../types/geometry";

export function resolveFacing(from: Point, to: Point, team: Team): Facing {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const horizontal = Math.abs(dx);
  const vertical = Math.abs(dy);

  if (vertical < horizontal * 0.35) {
    if (team === "ally") {
      return dx < 0 ? "upLeft" : "upRight";
    }
    return dx < 0 ? "downLeft" : "downRight";
  }

  if (dy < 0) {
    if (horizontal < 24) return "up";
    return dx < 0 ? "upLeft" : "upRight";
  }

  if (horizontal < 24) return "down";
  return dx < 0 ? "downLeft" : "downRight";
}

export function facingToAngle(facing: Facing): number {
  switch (facing) {
    case "up":
      return 0;
    case "upLeft":
      return -38;
    case "upRight":
      return 38;
    case "down":
      return 180;
    case "downLeft":
      return -142;
    case "downRight":
      return 142;
  }
}
