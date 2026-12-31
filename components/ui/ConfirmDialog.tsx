"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button, type ButtonVariant } from "./Button";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "gold" | "danger";
  loadingText?: string;
  icon?: ReactNode;
  note?: ReactNode;
}

/**
 * Accessible confirmation dialog. Every action that moves money (or commits
 * money) goes through this before anything is submitted.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  loadingText = "Working…",
  icon,
  note,
}: ConfirmDialogProps) {
  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);
  const titleId = useId();
  const descId = useId();

  onCloseRef.current = onClose;
  busyRef.current = busy;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => cancelRef.current?.focus(), 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busyRef.current) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) setBusy(false);
  }, [open]);

  async function handleConfirm() {
    try {
      setBusy(true);
      await onConfirm();
    } catch {
      // The caller reports the failure (usually with a toast) and keeps the dialog open.
    } finally {
      setBusy(false);
    }
  }

  if (!mounted || !open) return null;

  const confirmVariant: ButtonVariant = tone === "gold" ? "secondary" : tone === "danger" ? "danger" : "primary";

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 animate-fade bg-forest-950/55 backdrop-blur-[2px]"
        onClick={() => {
          if (!busyRef.current) onCloseRef.current();
        }}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="relative z-10 flex max-h-[92dvh] w-full animate-rise flex-col overflow-hidden rounded-t-3xl bg-cream shadow-lift sm:max-w-lg sm:rounded-3xl"
      >
        <div className="flex items-start gap-4 p-5 pb-4 sm:p-6 sm:pb-4">
          {icon && (
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-800"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-xl leading-snug text-forest-900 sm:text-2xl">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onCloseRef.current()}
            disabled={busy}
            aria-label="Close dialog"
            className="-mr-1 -mt-1 flex size-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-forest-900/5 hover:text-ink disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {(children || note) && (
          <div className="overflow-y-auto px-5 pb-1 sm:px-6">
            {children && (
              <div className="rounded-2xl border border-forest-900/8 bg-white p-4 sm:p-5">{children}</div>
            )}
            {note && <div className="mt-3 text-xs leading-relaxed text-ink-muted">{note}</div>}
          </div>
        )}

        <div className="mt-4 flex flex-col-reverse gap-2 border-t border-forest-900/8 bg-cream-100/60 p-4 sm:flex-row sm:justify-end sm:px-6">
          <Button
            ref={cancelRef}
            type="button"
            variant="outline"
            onClick={() => onCloseRef.current()}
            disabled={busy}
            fullWidth
            className="sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            onClick={handleConfirm}
            loading={busy}
            loadingText={loadingText}
            fullWidth
            className="sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
