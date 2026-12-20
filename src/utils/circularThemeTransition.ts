import { flushSync } from "react-dom";

export interface TransitionPoint {
  clientX?: number;
  clientY?: number;
  target?: EventTarget | null;
}

/**
 * Executes a circular reveal theme transition originating from a click or element position.
 */
export function runCircularThemeTransition(
  eventOrPoint:
    | React.MouseEvent
    | MouseEvent
    | TransitionPoint
    | null
    | undefined,
  updateCallback: () => void | Promise<void>,
) {
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;

  if (
    eventOrPoint &&
    typeof eventOrPoint.clientX === "number" &&
    typeof eventOrPoint.clientY === "number" &&
    (eventOrPoint.clientX !== 0 || eventOrPoint.clientY !== 0)
  ) {
    x = eventOrPoint.clientX;
    y = eventOrPoint.clientY;
  } else if (
    eventOrPoint &&
    eventOrPoint.target &&
    (eventOrPoint.target as HTMLElement).getBoundingClientRect
  ) {
    const rect = (eventOrPoint.target as HTMLElement).getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  // Expanding luminous ring line
  const spawnRippleRing = () => {
    if (typeof document === "undefined") return;
    const ring = document.createElement("div");
    ring.className = "theme-reveal-ring";
    ring.style.cssText = `
      position: fixed;
      left: ${x}px;
      top: ${y}px;
      width: ${endRadius * 2}px;
      height: ${endRadius * 2}px;
      margin-left: -${endRadius}px;
      margin-top: -${endRadius}px;
      border-radius: 50%;
      border: 2.5px solid var(--primary, #3b82f6);
      box-shadow: 0 0 20px 2px var(--primary, #3b82f6), inset 0 0 14px 1px var(--primary, #3b82f6);
      pointer-events: none;
      z-index: 100000;
      opacity: 0.95;
      transform: scale(0);
      transition: transform 520ms cubic-bezier(0.4, 0, 0.2, 1), opacity 520ms ease;
    `;
    document.body.appendChild(ring);
    requestAnimationFrame(() => {
      ring.style.transform = "scale(1)";
      ring.style.opacity = "0";
    });
    setTimeout(() => {
      ring.remove();
    }, 560);
  };

  const hasViewTransition =
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!hasViewTransition) {
    spawnRippleRing();
    updateCallback();
    return;
  }

  spawnRippleRing();

  const transition = (document as any).startViewTransition(async () => {
    flushSync(() => {
      updateCallback();
    });
  });

  transition.ready.then(() => {
    const clipPath = [
      `circle(0px at ${x}px ${y}px)`,
      `circle(${endRadius}px at ${x}px ${y}px)`,
    ];
    document.documentElement.animate(
      {
        clipPath: clipPath,
      },
      {
        duration: 500,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  });
}
