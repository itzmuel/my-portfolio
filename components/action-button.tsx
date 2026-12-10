import type { ButtonHTMLAttributes } from "react";

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

const variantClasses = {
  primary: "bg-developer text-white hover:bg-developer/90",
  secondary: "border border-white/15 bg-white/5 text-white/90 hover:bg-white/10",
} as const;

export function ActionButton({
  variant = "primary",
  className = "",
  ...props
}: ActionButtonProps) {
  return (
    <button
      className={`site-button ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}
