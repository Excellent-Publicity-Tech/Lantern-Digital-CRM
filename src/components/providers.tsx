"use client";

import { ThemeProvider } from "next-themes";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/tooltip";

// The CRM's provider stack, minus what a read-only screen doesn't need:
// light by default, no system theme, reduced motion honoured once here.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={0}>{children}</TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
