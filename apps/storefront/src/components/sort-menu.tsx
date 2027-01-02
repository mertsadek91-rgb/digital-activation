'use client';

import { type ReactNode, useEffect, useRef } from 'react';

import { ChevronIcon } from './icons';

/**
 * The sort orders behind one button, for the widths where a row of four would
 * scroll sideways (TASK-0154). A native `<details>` of plain links, so it
 * opens and sorts without JavaScript; the script only closes it on Escape, on
 * a press outside, when focus leaves and once an order is chosen.
 */
export function SortMenu({
  label,
  current,
  children,
}: {
  label: string;
  current: string;
  children: ReactNode;
}) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function onPress(event: PointerEvent): void {
      const node = menu.current;
      if (node?.open && !node.contains(event.target as Node)) node.open = false;
    }
    document.addEventListener('pointerdown', onPress);
    return () => document.removeEventListener('pointerdown', onPress);
  }, []);

  return (
    <details
      ref={menu}
      className="sort-menu"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !menu.current?.open) return;
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      }}
      onBlur={(event) => {
        // No related target is a press on something unfocusable, which the
        // listener above already judges.
        if (!event.relatedTarget || !menu.current) return;
        if (!menu.current.contains(event.relatedTarget)) menu.current.open = false;
      }}
    >
      <summary className="btn btn-outline">
        <span className="sort-menu-text">
          <span className="sort-menu-label">{label}</span>
          <span className="sort-menu-current">{current}</span>
        </span>
        <ChevronIcon />
      </summary>
      <nav
        className="sort-menu-list"
        aria-label={label}
        onClick={(event) => {
          // A new tab or window leaves this page, and its menu, as they are.
          if (event.metaKey || event.ctrlKey || event.shiftKey || !menu.current) return;
          if (!(event.target as Element).closest('a')) return;
          menu.current.open = false;
          menu.current.querySelector('summary')?.focus();
        }}
      >
        {children}
      </nav>
    </details>
  );
}
