import type { ComponentPropsWithRef } from "react";

interface ButtonProps extends Omit<ComponentPropsWithRef<"button">, "type"> {
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
}

/** Renders a clickable button with the primary (accent) or ghost variant. */
function Button({ variant = "primary", size = "md", className = "", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`btn btn--${variant} btn--${size} ${className}`.trim()}
      type="button"
    />
  );
}

export default Button;
