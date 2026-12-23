"use client";

import { useId, useRef } from "react";
import { motion } from "motion/react";

/** Segmented tabs whose forest-green indicator is one shared element that slides between options. */
export function Tabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const indicator = useId();
  const list = useRef<HTMLDivElement>(null);

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = (options.findIndex((o) => o.id === value) + step + options.length) % options.length;
    onChange(options[index].id);
    list.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus();
  }

  return (
    <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex rounded-full bg-card p-1 shadow-card">
      {options.map((option) => {
        const isSelected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onChange(option.id)}
            className={`press relative min-h-11 flex-1 rounded-full px-2 py-1 text-xs leading-tight font-semibold sm:text-sm ${isSelected ? "text-card" : "text-quiet"}`}
          >
            {isSelected && (
              <motion.span
                layoutId={indicator}
                className="absolute inset-0 rounded-full bg-brand"
                transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
