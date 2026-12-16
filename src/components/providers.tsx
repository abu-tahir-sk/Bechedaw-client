"use client";

import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/lib/session";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: "#141d1b",
            color: "#f6f8f5",
            borderRadius: "12px",
            fontSize: "14px",
            boxShadow: "0 18px 40px -24px rgba(0,0,0,.6)",
          },
          success: { iconTheme: { primary: "#41c89e", secondary: "#141d1b" } },
          error: { iconTheme: { primary: "#ff8530", secondary: "#141d1b" } },
        }}
      />
    </AuthProvider>
  );
}
