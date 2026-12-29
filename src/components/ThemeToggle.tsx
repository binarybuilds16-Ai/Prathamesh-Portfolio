"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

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

  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`${label}. Click to switch color theme.`}
      title={label}
      className="theme-control grid size-10 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[var(--text-primary)] transition hover:bg-[var(--alt)]"
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}
