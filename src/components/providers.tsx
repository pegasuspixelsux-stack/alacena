"use client";

import Link from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { MotionConfig } from "motion/react";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import { AuthProvider } from "@/lib/auth-context";
import "@/components/install/install-prompt"; // listens for beforeinstallprompt from the start

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="light">
      <LinkProvider component={Link}>
        <MotionConfig reducedMotion="user">
          <AuthProvider>{children}</AuthProvider>
        </MotionConfig>
      </LinkProvider>
    </Theme>
  );
}
