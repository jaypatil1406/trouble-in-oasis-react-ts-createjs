import {
  useRef,
  useEffect,
  type RefObject,
  type PointerEvent as ReactPointer,
} from "react";
import { type Game, type Item, rejection } from "./model";
import { type Scene, type Point } from "./scene";
export function useDrag(
  root: RefObject<HTMLElement>,
  scene: RefObject<Scene>,
  game: Game,
  blocked: boolean,
  drop: (i: Item) => void,
) {
  const active = useRef<{
    item: Item;
    bitmap: CJBitmap;
    start: Point;
    pointer: number;
    owner: Scene;
  } | null>(null);
  const busy = useRef(false);
  const latest = useRef({ game, blocked, drop });
  latest.current = { game, blocked, drop };
  const point = (e: { clientX: number; clientY: number }) => {
    const r = root.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * 1920) / r.width,
      y: ((e.clientY - r.top) * 1080) / r.height,
    };
  };
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const a = active.current;
      if (a && a.pointer === e.pointerId) {
        e.preventDefault();
        a.owner.move(a.bitmap, point(e));
      }
    };
    const end = (e: PointerEvent) => {
      const a = active.current;
      if (!a || a.pointer !== e.pointerId) return;
      active.current = null;
      const p = point(e),
        s = latest.current;
      const inside = p.x > 60 && p.x < 1860 && p.y > 230 && p.y < 825;
      const allowed =
        inside &&
        !s.blocked &&
        s.game.phase === "play" &&
        !rejection(s.game, a.item);
      busy.current = true;
      a.owner.finish(a.bitmap, a.item, a.start, allowed, () => {
        busy.current = false;
        if (
          inside &&
          !latest.current.blocked &&
          latest.current.game.round === s.game.round
        )
          latest.current.drop(a.item);
      });
    };
    const cancel = () => {
      const a = active.current;
      if (a) a.owner.remove(a.bitmap);
      active.current = null;
      busy.current = false;
    };
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    return () => {
      cancel();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
    };
  }, [game.round]);
  return (e: ReactPointer, i: Item) => {
    if (
      e.button !== 0 ||
      blocked ||
      game.phase !== "play" ||
      busy.current ||
      active.current ||
      !scene.current
    )
      return;
    e.preventDefault();
    const start = point(e);
    active.current = {
      item: i,
      bitmap: scene.current.ghost(i, start),
      start,
      pointer: e.pointerId,
      owner: scene.current,
    };
  };
}
