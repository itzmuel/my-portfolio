import Link from "next/link";
import type { ReactNode } from "react";

type ActionLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "light";
  className?: string;
};

const variantClasses = {
  primary: "bg-developer text-white hover:bg-developer/90",
  secondary: "border border-white/15 bg-white/5 text-white/90 hover:bg-white/10",
  light: "bg-white text-background hover:bg-slate-200",
} as const;

export function ActionLink({
  href,
  children,
  variant = "primary",
  className = "",
}: ActionLinkProps) {
  return (
    <Link
      href={href}
      className={`site-button ${variantClasses[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
