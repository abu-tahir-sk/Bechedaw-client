import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { DashboardSkeleton } from "@/components/dashboard/parts";

/**
 * Dashboard route group (URLs stay /dashboard/*).
 * The shell renders the sidebar/header and enforces role access on the
 * client while the Express API re-checks every request on the server.
 *
 * The shell reads the session and the current URL, which are only known at
 * request time, so it streams in behind a Suspense boundary while the rest
 * of the app prerenders into the static shell.
 */
export const instant = false;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="container-x py-10">
          <DashboardSkeleton />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
