import { Server } from "lucide-react";
import { formatElapsed } from "../utils/formatters.js";

export default function ServerWakeBanner({ elapsedMs, onOpen }) {
  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2">
          <Server aria-hidden="true" className="shrink-0 text-amber-700" size={16} />
          <span>
            Waking up the demo server &mdash; first load can take a minute or more
            <span className="ml-2 font-semibold tabular-nums">{formatElapsed(elapsedMs)}</span>
          </span>
        </p>
        <button
          className="self-start rounded-md px-2 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800 underline-offset-4 transition hover:bg-amber-100 hover:underline sm:self-auto"
          onClick={onOpen}
          type="button"
        >
          Why is this slow?
        </button>
      </div>
    </div>
  );
}
