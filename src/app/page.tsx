"use client";

import { useEffect, useRef } from "react";
import { attachLegacyExperience } from "@/components/legacyExperience";
import { LEGACY_MARKUP } from "@/data/legacyMarkup";

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    return attachLegacyExperience(rootRef.current);
  }, []);

  return (
    <div
      ref={rootRef}
      className="min-h-screen"
      dangerouslySetInnerHTML={{ __html: LEGACY_MARKUP }}
    />
  );
}
