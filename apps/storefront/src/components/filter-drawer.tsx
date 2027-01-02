'use client';

import { type ReactNode, useCallback, useEffect, useId, useRef, useState } from 'react';

import { CloseIcon, FilterIcon } from './icons';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Where `listing.css` turns the sheet into the column beside the grid. */
const COLUMN = '(min-width: 68rem)';

/**
 * The filter panel. On a wide screen it is a column beside the grid, always
 * open (TASK-0154, after the Stitch listing design): `listing.css` draws it
 * in place and hides the button and the close control. Below that it is the
 * kit's sheet (`02_Components/*\/filter-sheet`), opened by the button. Either
 * way nothing moves until "Show results", so the grid does not reshuffle
 * while the shopper is still ticking.
 *
 * The form inside is server-rendered and works on its own — a GET form whose
 * every state is a URL — so this component only adds behaviour, never
 * content. Without JavaScript the "Filters" control is a plain link to
 * `#<id>` and the panel opens through `:target` in the stylesheet; with it,
 * the same link opens a real modal: `role="dialog"` and `aria-modal` while
 * open, focus moved in and trapped (Tab wraps), Escape and the backdrop close
 * it, and focus goes back to the control.
 */
export function FilterDrawer({
  id,
  buttonLabel,
  title,
  closeLabel,
  children,
}: {
  id: string;
  buttonLabel: string;
  title: string;
  closeLabel: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLAnchorElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    toggle.current?.focus();
  }, []);

  // `:target` shows the panel only until this runs (`is-live` ends it), so the
  // address never decides whether an open sheet can be closed. Arriving on
  // `…#filters` — the no-JS link, or a shared one — opens the real dialog.
  const [live, setLive] = useState(false);
  useEffect(() => {
    setLive(true);
    if (window.location.hash === `#${id}` && !window.matchMedia(COLUMN).matches) setOpen(true);
  }, [id]);

  // A sheet left open while the window grows becomes the column: drop the
  // dialog role, the focus trap and the scroll lock with it. Focus stays in the
  // panel, on a control the column still shows.
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia(COLUMN);
    const onChange = (): void => {
      if (!wide.matches) return;
      setOpen(false);
      panel.current?.focus({ preventScroll: true });
    };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const node = panel.current;
    node?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    function onKey(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab' || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (item) => item.offsetParent !== null,
      );
      const head = items[0];
      const tail = items[items.length - 1];
      if (!head || !tail) return;
      if (event.shiftKey && document.activeElement === head) {
        event.preventDefault();
        tail.focus();
      } else if (!event.shiftKey && document.activeElement === tail) {
        event.preventDefault();
        head.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, close]);

  return (
    <>
      <a
        ref={toggle}
        href={`#${id}`}
        className="btn btn-outline filter-toggle"
        aria-controls={id}
        aria-expanded={open}
        onClick={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
      >
        <FilterIcon />
        <span>{buttonLabel}</span>
      </a>

      {open ? <div className="filter-backdrop" aria-hidden="true" onClick={close} /> : null}

      <div
        ref={panel}
        id={id}
        className={`filter-panel${live ? ' is-live' : ''}${open ? ' is-open' : ''}`}
        {...(open ? { role: 'dialog', 'aria-modal': true, 'aria-labelledby': titleId } : {})}
        tabIndex={-1}
        onSubmit={() => {
          // The form is rebuilt for the new URL, so focus waits outside it: on
          // the control that opened the sheet, or on the column itself.
          if (open) close();
          else panel.current?.focus({ preventScroll: true });
        }}
      >
        <div className="filter-panel-head">
          <h2 id={titleId}>{title}</h2>
          <a
            href="#"
            className="icon-button filter-close"
            aria-label={closeLabel}
            onClick={(event) => {
              event.preventDefault();
              close();
            }}
          >
            <CloseIcon />
          </a>
        </div>
        {children}
      </div>
    </>
  );
}
