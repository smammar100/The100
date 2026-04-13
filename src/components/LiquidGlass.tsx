"use client";

import type { ReactNode } from "react";

export function LiquidGlass({
  children,
  className = "",
  rounded = "2rem",
  as: Tag = "div",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  rounded?: string;
  as?: "div" | "ul";
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={`liquid-glass ${className}`}
      style={{ borderRadius: rounded }}
      {...rest}
    >
      <span className="liquid-glass__filter" aria-hidden="true" />
      <span className="liquid-glass__overlay" aria-hidden="true" />
      <span className="liquid-glass__specular" aria-hidden="true" />
      <span className="liquid-glass__content">{children}</span>
    </Tag>
  );
}
