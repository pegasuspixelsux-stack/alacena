"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { IconButton } from "@astryxdesign/core/IconButton";
import { X } from "lucide-react";
import { useMedia } from "./use-media";

const drawer = { duration: 0.42, ease: [0.32, 0.72, 0, 1] as const };

/**
 * Bottom sheet on phones, right-hand drawer from `md` up. A native <dialog>
 * supplies the focus trap and Escape; Motion supplies the movement.
 */
export function Sheet({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useDragControls();
  const isSide = useMedia("(min-width: 48rem)");
  const hidden = isSide ? "translate(100%, 0%)" : "translate(0%, 100%)";
  const [isMounted, setMounted] = useState(isOpen);
  if (isOpen && !isMounted) setMounted(true);

  // Next keeps hidden routes alive (<Activity>): leaving the route must dismiss the sheet.
  const dismiss = useEffectEvent(() => {
    onClose();
    setMounted(false);
  });
  useEffect(() => () => dismiss(), []);

  useEffect(() => {
    const dialog = ref.current;
    if (isMounted && dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, [isMounted]);

  if (!isMounted) return null;

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="sheet"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <AnimatePresence onExitComplete={() => setMounted(false)}>
        {isOpen && (
          <motion.div key="sheet" className="absolute inset-0 flex flex-col justify-end md:flex-row md:justify-end">
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-ink/50"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={drawer}
            />
            <motion.div
              className="relative flex max-h-[85dvh] w-full flex-col rounded-t-3xl bg-card text-ink md:h-full md:max-h-none md:w-[26rem] md:rounded-l-3xl md:rounded-tr-none"
              initial={{ transform: hidden }}
              animate={{ transform: "translate(0%, 0%)" }}
              exit={{ transform: hidden }}
              transition={drawer}
              drag={isSide ? false : "y"}
              dragControls={drag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 120 || info.velocity.y > 500) onClose();
              }}
            >
              <div className="cursor-grab touch-none px-5 pt-3 md:invisible" onPointerDown={(event) => drag.start(event)}>
                <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-line" />
              </div>
              <div className="flex items-center justify-between gap-3 px-5 pt-3 pb-2">
                <h2 className="text-lg font-bold">{title}</h2>
                <IconButton label="Cerrar" variant="ghost" icon={<X size={20} />} onClick={onClose} />
              </div>
              <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
                {children}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
