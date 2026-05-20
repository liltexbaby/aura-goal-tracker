"use client";

import { useState, useTransition, useEffect } from "react";
import { X, RefreshCw, PenLine } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { resetGoal, updateGoal } from "@/server/goal-actions";
import type { WeeklyGoal, ActionResult } from "@/lib/goal-engine/types";
import { useActionState } from "react";

interface ResetGoalDialogProps {
  goal: WeeklyGoal;
  /** "text" = underlined link (default) | "icon" = small pencil button */
  variant?: "text" | "icon";
}

type DialogView = "menu" | "edit" | "confirm_reset";

// ─── Animation variants ───────────────────────────────────────────────────────

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const panelVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 380, damping: 30 },
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.97,
    transition: { duration: 0.18, ease: [0.4, 0, 1, 1] as [number, number, number, number] },
  },
};

const viewVariants = {
  initial: { opacity: 0, x: 8 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
  exit: { opacity: 0, x: -8, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] as [number, number, number, number] } },
};

// ─── Main component ───────────────────────────────────────────────────────────

export function ResetGoalDialog({ goal, variant = "text" }: ResetGoalDialogProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<DialogView>("menu");
  const [resetPending, startResetTransition] = useTransition();

  const [editState, editAction, editPending] = useActionState<ActionResult, FormData>(
    updateGoal,
    { success: false }
  );

  function handleOpen() {
    setView("menu");
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    setTimeout(() => setView("menu"), 250);
  }

  function handleReset() {
    startResetTransition(async () => {
      await resetGoal(goal.id);
      handleClose();
    });
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget) handleClose();
  }

  return (
    <>
      {/* Trigger */}
      {variant === "icon" ? (
        <button
          onClick={handleOpen}
          aria-label="Adjust or reset goal"
          className="w-7 h-7 rounded-full flex items-center justify-center text-aura-warm-gray hover:bg-aura-mist hover:text-aura-charcoal transition-colors duration-150"
        >
          <PenLine size={13} strokeWidth={1.5} />
        </button>
      ) : (
        <button
          onClick={handleOpen}
          className="text-xs text-aura-warm-gray underline underline-offset-2 decoration-aura-warm-gray-light hover:text-aura-charcoal-soft hover:decoration-aura-charcoal-soft transition-colors duration-150"
        >
          Adjust or reset goal
        </button>
      )}

      {/* Animated dialog */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-aura-charcoal/30 backdrop-blur-sm"
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-label="Goal options"
          >
            <motion.div
              key="panel"
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative w-full max-w-sm rounded-[1.5rem] bg-white shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-aura-mist">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.h2
                    key={view}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.2 } }}
                    exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                    className="font-serif text-lg text-aura-charcoal"
                    style={{ fontFamily: "var(--font-serif)" }}
                  >
                    {view === "menu" ? "Your Goal" : view === "edit" ? "Adjust Goal" : "Start Fresh?"}
                  </motion.h2>
                </AnimatePresence>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 rounded-full bg-aura-mist flex items-center justify-center text-aura-warm-gray hover:bg-aura-beige transition-colors"
                  aria-label="Close"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Animated view content */}
              <div className="px-6 py-5 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={view}
                    variants={viewVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                  >
                    {view === "menu" && (
                      <MenuView
                        goal={goal}
                        onEdit={() => setView("edit")}
                        onReset={() => setView("confirm_reset")}
                      />
                    )}
                    {view === "edit" && (
                      <EditView
                        goal={goal}
                        editAction={editAction}
                        editState={editState}
                        editPending={editPending}
                        onSuccess={handleClose}
                        onCancel={() => setView("menu")}
                      />
                    )}
                    {view === "confirm_reset" && (
                      <ConfirmResetView
                        pending={resetPending}
                        onConfirm={handleReset}
                        onCancel={() => setView("menu")}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Sub-views ────────────────────────────────────────────────────────────────

function MenuView({
  goal,
  onEdit,
  onReset,
}: {
  goal: WeeklyGoal;
  onEdit: () => void;
  onReset: () => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-aura-warm-gray mb-4 leading-relaxed">{goal.title}</p>

      <button
        onClick={onEdit}
        className="w-full flex items-center gap-3 rounded-xl border border-aura-mist px-4 py-3 text-sm text-aura-charcoal-soft hover:bg-aura-beige hover:border-aura-warm-gray-light transition-colors"
      >
        <PenLine size={15} strokeWidth={1.5} className="text-aura-warm-gray" />
        <div className="text-left">
          <div className="font-medium text-aura-charcoal">Adjust my goal</div>
          <div className="text-xs text-aura-warm-gray mt-0.5">Edit the title or target days</div>
        </div>
      </button>

      <button
        onClick={onReset}
        className="w-full flex items-center gap-3 rounded-xl border border-aura-mist px-4 py-3 text-sm text-aura-charcoal-soft hover:bg-aura-blush/20 hover:border-aura-blush transition-colors"
      >
        <RefreshCw size={15} strokeWidth={1.5} className="text-aura-warm-gray" />
        <div className="text-left">
          <div className="font-medium text-aura-charcoal">Start fresh this week</div>
          <div className="text-xs text-aura-warm-gray mt-0.5">Reset and set a new intention</div>
        </div>
      </button>
    </div>
  );
}

function EditView({
  goal,
  editAction,
  editState,
  editPending,
  onSuccess,
  onCancel,
}: {
  goal: WeeklyGoal;
  editAction: (formData: FormData) => void;
  editState: ActionResult;
  editPending: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (editState.success) onSuccess();
  }, [editState.success, onSuccess]);

  return (
    <form action={editAction} className="space-y-4">
      <input type="hidden" name="goalId" value={goal.id} />

      <div>
        <label htmlFor="edit-title" className="block text-xs font-medium text-aura-charcoal-soft mb-1.5">
          Goal
        </label>
        <textarea
          id="edit-title"
          name="title"
          defaultValue={goal.title}
          rows={3}
          className="w-full rounded-xl border border-aura-mist bg-aura-cream px-3 py-2.5 text-sm text-aura-charcoal placeholder:text-aura-warm-gray-light resize-none focus:border-aura-warm-gray focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-aura-charcoal-soft mb-1.5">
          Target days per week
        </label>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <label key={n} className="flex-1 cursor-pointer">
              <input type="radio" name="targetCount" value={n} defaultChecked={n === goal.target_count} className="sr-only peer" />
              <span className="flex h-9 items-center justify-center rounded-lg border border-aura-mist text-sm text-aura-warm-gray peer-checked:border-aura-charcoal peer-checked:text-aura-charcoal peer-checked:bg-aura-mist hover:border-aura-warm-gray-light transition-colors">
                {n}
              </span>
            </label>
          ))}
        </div>
      </div>

      {editState.error && <p className="text-xs text-red-500">{editState.error}</p>}

      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-aura-mist px-4 py-2.5 text-sm text-aura-warm-gray hover:bg-aura-mist transition-colors">
          Cancel
        </button>
        <button type="submit" disabled={editPending} className="flex-1 rounded-xl bg-aura-charcoal px-4 py-2.5 text-sm text-white hover:bg-aura-charcoal-soft disabled:opacity-50 transition-colors">
          {editPending ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function ConfirmResetView({
  pending,
  onConfirm,
  onCancel,
}: {
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-aura-charcoal-soft leading-relaxed">
        Resetting will clear your check-ins and let you set a fresh intention. This week&apos;s progress won&apos;t be saved.
      </p>
      <p className="text-xs text-aura-warm-gray italic">
        Wellness isn&apos;t about streaks — it&apos;s about returning.
      </p>
      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-aura-mist px-4 py-2.5 text-sm text-aura-warm-gray hover:bg-aura-mist transition-colors">
          Keep going
        </button>
        <button type="button" onClick={onConfirm} disabled={pending} className="flex-1 rounded-xl bg-aura-blush/60 px-4 py-2.5 text-sm text-aura-charcoal hover:bg-aura-blush disabled:opacity-50 transition-colors">
          {pending ? "Resetting…" : "Yes, reset"}
        </button>
      </div>
    </div>
  );
}
