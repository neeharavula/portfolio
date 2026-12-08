/* Accent dot that follows the cursor and morphs into a "SEE <TYPE>" pill
   on project card hover (see useCursor/CursorProvider). */

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ssr";
import { useCursor } from "@/components/cursor-context";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

const isTouchDevice = () =>
  "ontouchstart" in window || navigator.maxTouchPoints > 0;

// Enabled on non-touch clients without reduced motion; re-checks if the
// reduced-motion preference changes. Always false during SSR.
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const getEnabled = () =>
  !window.matchMedia(REDUCED_MOTION).matches && !isTouchDevice();
const getServerEnabled = () => false;

const CustomCursor = () => {
  const { label } = useCursor();
  const enabled = useSyncExternalStore(subscribe, getEnabled, getServerEnabled);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springX = useSpring(mouseX, { stiffness: 500, damping: 40, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 500, damping: 40, mass: 0.5 });

  useEffect(() => {
    if (!enabled) return;

    const onMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  return (
    <motion.div
      style={{ left: springX, top: springY }}
      className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
        className={`flex items-center justify-center rounded-full bg-accent text-[#ededed] ${
          label ? "gap-xs px-md py-xs" : "w-3 h-3"
        }`}
      >
        {label && (
          <span className="flex items-center gap-xs font-navigation text-xs uppercase whitespace-nowrap">
            See {label}
            <ArrowUpRightIcon size={14} weight="bold" />
          </span>
        )}
      </motion.div>
    </motion.div>
  );
};

export default CustomCursor;
