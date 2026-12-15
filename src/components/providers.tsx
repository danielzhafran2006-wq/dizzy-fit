"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { usePreferencesStore } from "@/features/platform/use-preferences";

function AccentSynchronizer() {
  const accent = usePreferencesStore((s) => s.accent);

  React.useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
  }, [accent]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <AccentSynchronizer />
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            className:
              "!bg-card !text-foreground !border !border-border !rounded-xl !text-sm !font-medium",
          }}
        />
      </QueryClientProvider>
    </NextThemesProvider>
  );
}
