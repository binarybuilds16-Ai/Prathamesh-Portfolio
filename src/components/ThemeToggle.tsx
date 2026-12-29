"use client";

import { useEffect, useState } from "react";

type ThemeChoice = "system" | "light" | "dark";
const STORAGE_KEY = "color-scheme";

function applyScheme(choice: ThemeChoice) {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (choice === "system") {
    delete root.dataset.theme;
    meta?.setAttribute("content", "light dark");
  } else {
    root.dataset.theme = choice;
    meta?.setAttribute("content", choice);
  }
  try {
    if (choice === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Ignore storage restrictions
  }
}

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark") {
        setChoice(stored);
        applyScheme(stored);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const cycleTheme = () => {
    const order: ThemeChoice[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(choice) + 1) % order.length];
    setChoice(next);
    applyScheme(next);
  };

  const label = `Theme: ${choice[0].toUpperCase()}${choice.slice(1)}`;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`${label}. Click to switch color theme.`}
      className="rounded-full border border-[var(--border)] bg-transparent px-3 py-1 text-[13px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
    >
      {label}
    </button>
  );
}
