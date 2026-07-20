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

const base =
  "focus-ring inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold tracking-wide uppercase transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 min-h-11";

const variants = {
  solid: "bg-gold text-void hover:bg-gold-bright",
  outline: "border border-ivory/40 text-ivory hover:border-gold hover:text-gold-bright",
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
