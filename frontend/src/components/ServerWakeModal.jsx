import { useEffect, useRef } from "react";
import { Server, X } from "lucide-react";
import { formatElapsed } from "../utils/formatters.js";

export default function ServerWakeModal({ open, waking, elapsedMs, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }

    if (!open) {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    function handleCancel(event) {
      event.preventDefault();
      onClose();
    }

    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onClose]);

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) {
      onClose();
    }
  }

  return (
    <dialog
      aria-describedby="server-wake-description"
      aria-labelledby="server-wake-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-white p-0 text-stone-950 shadow-2xl backdrop:bg-stone-950/50"
      onClick={handleBackdropClick}
      ref={dialogRef}
    >
      <div className="flex items-start gap-3 border-b border-amber-200/80 bg-amber-50 px-5 py-4">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Server aria-hidden="true" size={20} />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700">Free hosting</p>
          <h2 className="text-lg font-semibold text-stone-950" id="server-wake-title">
            {waking ? "Waking up the demo server" : "Why this demo can be slow"}
          </h2>
        </div>
        <button
          aria-label="Close"
          className="ml-auto -mr-1 -mt-1 rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>

      <div className="space-y-3 px-5 py-5 text-sm leading-6 text-stone-600" id="server-wake-description">
        <p>
          This portfolio demo runs on free hosting, so the backend sleeps when nobody visits for a while.
          The first visit after that has to wake it up &mdash; usually under a minute, but it can occasionally
          take a few minutes.
        </p>
        <p>Your data will load automatically. No need to refresh.</p>
        <p className="rounded-lg bg-stone-100 px-3 py-2 text-stone-700">
          Once the server is awake, the rest of the demo is fast.
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t border-stone-200 bg-stone-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-2 text-sm text-stone-600">
          <span
            className={`h-2 w-2 rounded-full ${
              waking ? "animate-pulse bg-amber-500" : "bg-emerald-500"
            }`}
          />
          {waking ? `Waking up\u2026 ${formatElapsed(elapsedMs)}` : "Server is awake"}
        </p>
        <div className="flex gap-2">
          {waking && elapsedMs > 90000 ? (
            <button
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50"
              onClick={() => window.location.reload()}
              type="button"
            >
              Refresh
            </button>
          ) : null}
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-stone-950 px-4 text-sm font-medium text-white transition hover:bg-stone-800"
            onClick={onClose}
            type="button"
          >
            {waking ? "Keep waiting" : "Got it"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
