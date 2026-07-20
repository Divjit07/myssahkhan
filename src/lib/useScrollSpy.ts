"use client";

import { useEffect, useState } from "react";
import { scenes } from "@/content/scenes";

/** Tracks which storyboard chapter section is currently centered in the viewport. */
export function useScrollSpy(): string {
  const [activeId, setActiveId] = useState(scenes[0].id);

  useEffect(() => {
    const sections = scenes
      .map((scene) => document.getElementById(`scene-${scene.id}`))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;
        const top = visible.reduce((a, b) => (a.intersectionRatio > b.intersectionRatio ? a : b));
        const id = top.target.id.replace("scene-", "");
        setActiveId(id);
      },
      { threshold: [0.25, 0.5, 0.75], rootMargin: "-20% 0px -20% 0px" },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return activeId;
}
