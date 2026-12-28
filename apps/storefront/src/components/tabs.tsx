'use client';

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react';

export interface TabEntry {
  key: string;
  label: string;
  /** Rendered on the server and handed in: this component only shows or hides it. */
  panel: ReactNode;
}

/**
 * One section, several rows of products, one shown at a time (TASK-0153).
 *
 * Every panel is in the HTML as delivered; the ones not chosen are `hidden`,
 * so their lazy pictures load only when they are opened. The keyboard follows
 * the ARIA tabs pattern: one tab stop, arrow keys between tabs (mirrored on
 * the Arabic page, where "next" is to the left), Home and End.
 */
export function Tabs({
  label,
  look,
  entries,
}: {
  /** What the row of tabs chooses between, for assistive technology. */
  label: string;
  /** `titles`: section-heading size with an underline. `chips`: a row of pills. */
  look: 'titles' | 'chips';
  entries: TabEntry[];
}) {
  const id = useId();
  const [current, setCurrent] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    const step = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1;
    const last = entries.length - 1;
    let next: number;
    if (event.key === 'ArrowRight') next = current + step;
    else if (event.key === 'ArrowLeft') next = current - step;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else return;
    event.preventDefault();
    next = next < 0 ? last : next > last ? 0 : next;
    setCurrent(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="tab-set">
      <div
        className={`tab-list tab-list-${look}`}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
      >
        {entries.map((entry, index) => (
          <button
            key={entry.key}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${entry.key}`}
            aria-controls={`${id}-panel-${entry.key}`}
            aria-selected={index === current}
            tabIndex={index === current ? 0 : -1}
            className={`${look === 'chips' ? 'chip' : 'tab-title'}${index === current ? ' is-active' : ''}`}
            onClick={() => setCurrent(index)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      {entries.map((entry, index) => (
        <div
          key={entry.key}
          role="tabpanel"
          id={`${id}-panel-${entry.key}`}
          aria-labelledby={`${id}-tab-${entry.key}`}
          hidden={index !== current}
        >
          {entry.panel}
        </div>
      ))}
    </div>
  );
}
