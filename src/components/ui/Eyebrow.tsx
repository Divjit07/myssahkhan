import { clsx } from "clsx";
import type { ComponentPropsWithoutRef } from "react";

export function Eyebrow({
  children,
  className,
  ...rest
}: { children: React.ReactNode; className?: string } & ComponentPropsWithoutRef<"span">) {
  return (
    <span
      className={clsx(
        "text-eyebrow inline-block font-body uppercase text-gold-bright/90",
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
