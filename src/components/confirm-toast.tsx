"use client";

import toast from "react-hot-toast";

/**
 * Displays a non-blocking toast confirmation prompt instead of browser-native
 * `window.confirm()`, resolving to `true` when confirmed or `false` when cancelled.
 */
export function confirmToast(message: string, confirmLabel = "Confirm"): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (id: string, ok: boolean) => {
      if (settled) return;
      settled = true;
      toast.dismiss(id);
      resolve(ok);
    };

    toast.custom(
      (t) => (
        <div
          className={`pointer-events-auto flex w-full max-w-sm flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-xl transition ${
            t.visible ? "opacity-100 scale-100" : "opacity-0 scale-95"
          }`}
        >
          <p className="text-sm font-semibold leading-snug text-ink-900">{message}</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => finish(t.id, false)}
              className="rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => finish(t.id, true)}
              className="rounded-lg bg-ember-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ember-700"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      ),
      { duration: 15000 }
    );
  });
}
