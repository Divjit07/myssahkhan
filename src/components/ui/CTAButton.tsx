import Link from "next/link";
import { clsx } from "clsx";
import type { ComponentPropsWithoutRef } from "react";

type BaseProps = {
  variant?: "solid" | "outline";
  className?: string;
  children: React.ReactNode;
};

type LinkProps = BaseProps & { href: string } & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className">;
type ButtonProps = BaseProps & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<"button">,
    "className"
  >;

// Sharp corners, thin rule, slow deliberate color transition — a quiet
// invert on hover rather than a bouncy lift. No filled pill, no shadow.
const base =
  "focus-ring inline-flex min-h-11 items-center justify-center gap-2 border px-8 py-3.5 text-xs font-medium uppercase tracking-[0.2em] transition-colors duration-500 ease-out disabled:pointer-events-none disabled:opacity-40";

const variants = {
  solid: "border-ivory bg-ivory text-void hover:bg-transparent hover:text-ivory",
  outline: "border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory hover:text-void",
};

export function CTAButton(props: LinkProps | ButtonProps) {
  const { variant = "solid", className, children } = props;
  const classes = clsx(base, variants[variant], className);

  if ("href" in props && props.href) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- stripped so they aren't spread onto the DOM node
    const { href, variant: _v, className: _c, children: _ch, ...rest } = props;
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- stripped so they aren't spread onto the DOM node
  const { variant: _v2, className: _c2, children: _ch2, ...rest } = props as ButtonProps;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
