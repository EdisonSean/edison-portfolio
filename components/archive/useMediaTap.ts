import { useEffect, type RefObject } from "react";
import { dragThreshold } from "@/components/layout/ScrollEnhancer";

type Point = { clientX: number; clientY: number };
type Press = {
  target: EventTarget | null;
  x: number;
  y: number;
  scrollY: number;
  threshold: number;
  released: boolean;
};

// Some browsers still dispatch click after a drag, even if it ends where it began.
export function useMediaTap(container: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = container.current;
    if (!section) return;
    let press: Press | null = null;
    const cancel = () => {
      press = null;
    };
    const start = (target: EventTarget | null, point: Point, touch: boolean) => {
      press = {
        target,
        x: point.clientX,
        y: point.clientY,
        scrollY: window.scrollY,
        threshold: touch ? 8 : dragThreshold,
        released: false,
      };
    };
    const move = (point: Point) => {
      if (!press || press.released) return;
      const distance = Math.hypot(point.clientX - press.x, point.clientY - press.y);
      if (distance >= press.threshold) {
        cancel();
      }
    };
    const end = (point: Point) => {
      move(point);
      if (press) press.released = true;
    };
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return cancel();
      start(event.target, event, event.pointerType === "touch");
    };
    const touchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return cancel();
      start(event.target, event.touches[0], true);
    };
    const touchMove = (event: TouchEvent) => move(event.changedTouches[0]);
    const isTap = (target: EventTarget | null) =>
      press?.released && press.target === target && window.scrollY === press.scrollY;

    const touchEnd = (event: TouchEvent) => {
      end(event.changedTouches[0]);
      const target = event.target;
      // A WebView can drop the compatibility click immediately after a swipe.
      // Only synthesize it inside the locked preview, where no page fling can stop.
      if (event.cancelable && target instanceof HTMLElement && target.closest("dialog")) {
        event.preventDefault();
        if (isTap(target)) target.click();
        cancel();
      }
    };

    const guardClick = (event: MouseEvent) => {
      if (event.detail === 0) return; // Keyboard, assistive or validated touch activation
      if (!(event.target instanceof Element && event.target.closest("button, dialog"))) return;
      if (!isTap(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
      cancel();
    };

    const options = { capture: true, passive: true };
    if (window.PointerEvent) {
      window.addEventListener("pointerdown", down, options);
      window.addEventListener("pointermove", move, options);
      window.addEventListener("pointerup", end, options);
      window.addEventListener("pointercancel", cancel, options);
    } else {
      window.addEventListener("touchstart", touchStart, options);
      window.addEventListener("touchmove", touchMove, options);
      window.addEventListener("touchcancel", cancel, options);
    }
    section.addEventListener("touchend", touchEnd, { passive: false });
    section.addEventListener("click", guardClick, true);
    window.addEventListener("scroll", cancel, options);
    window.addEventListener("wheel", cancel, options);
    window.addEventListener("blur", cancel);
    window.addEventListener("contextmenu", cancel, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", end, true);
      window.removeEventListener("pointercancel", cancel, true);
      window.removeEventListener("touchstart", touchStart, true);
      window.removeEventListener("touchmove", touchMove, true);
      window.removeEventListener("touchcancel", cancel, true);
      section.removeEventListener("touchend", touchEnd);
      section.removeEventListener("click", guardClick, true);
      window.removeEventListener("scroll", cancel, true);
      window.removeEventListener("wheel", cancel, true);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("contextmenu", cancel, true);
    };
  }, [container]);
}
