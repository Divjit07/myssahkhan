import { clsx } from "clsx";
import { Eyebrow } from "./Eyebrow";

export function SectionHeading({
  eyebrow,
  children,
  align = "left",
  className,
}: {
  eyebrow?: string;
  children: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={clsx("flex flex-col gap-3", align === "center" && "items-center text-center", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="text-display-lg font-display font-bold tracking-tight text-ivory text-balance">{children}</h2>
    </div>
  );
}
