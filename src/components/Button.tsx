import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  /** primary: 브랜드 그린 / secondary: 흰 배경 + 테두리 / ghost: 배경 없음 / danger: 삭제·반려 */
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    "border-brand bg-brand text-fg-on-brand hover:border-brand-hover hover:bg-brand-hover active:bg-brand-active",
  secondary:
    "border-border-strong bg-bg-control text-fg-secondary hover:bg-bg-subtle active:bg-bg-hover",
  ghost:
    "border-transparent bg-transparent text-fg-subtle hover:bg-bg-subtle hover:text-fg-primary",
  danger:
    "border-danger/30 bg-danger-soft text-danger hover:border-danger/50 hover:bg-danger/15",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: "h-8 min-w-14 rounded-md px-2.5 text-ui-xs",
  md: "h-10 min-w-24 rounded-lg px-4 text-ui-sm",
  lg: "h-12 min-w-32 rounded-lg px-6 text-ui-base",
};

function Button({
  children,
  className = "",
  onClick,
  disabled,
  type = "button",
  variant = "secondary",
  size = "md",
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`font-pretendard focus-visible:ring-focus-ring/40 inline-flex cursor-pointer items-center justify-center gap-1.5 border font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASS[variant]} ${SIZE_CLASS[size]} ${className}`.trim()}
    >
      {children}
    </button>
  );
}

export default Button;
