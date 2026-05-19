"use client";

import { AnimatePresence, motion } from "framer-motion";

interface PageTransitionProps {
  /** Changes when the page state switches — triggers AnimatePresence exit + enter */
  pageKey: string;
  children: React.ReactNode;
}

const variants = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.99,
    transition: { duration: 0.28, ease: [0.4, 0, 1, 1] as [number, number, number, number] },
  },
};

/**
 * Wraps page-level content in AnimatePresence so that switching between
 * the goal setup view and the dashboard view fades smoothly.
 *
 * `initial={false}` prevents any animation on the very first render —
 * the GoalSetupForm and Dashboard both have their own entrance animations.
 */
export function PageTransition({ pageKey, children }: PageTransitionProps) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pageKey}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1 flex flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
