import React from "react";

interface BaseBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  color?: string;
  backgroundColor?: string;
  children?: React.ReactNode;
}

export interface BadgeProps extends BaseBadgeProps {
  text?: string;
}

export const PrxBadge = React.forwardRef<HTMLSpanElement, BadgeProps>((props: BadgeProps) => {
  const badgeStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "0.25em 0.4em",
    fontSize: "75%",
    fontWeight: 700,
    lineHeight: 1,
    textAlign: "center",
    whiteSpace: "nowrap",
    verticalAlign: "baseline",
    borderRadius: "0.25rem",
  };

  return <BaseBadge {...props}>{props.text}</BaseBadge>;
});

export const BaseBadge = React.forwardRef<HTMLSpanElement, BadgeProps>(({ color = "#fff", backgroundColor = "#007bff", children, ...props }, ref) => {
  const badgeStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "0.25em 0.4em",
    fontSize: "75%",
    fontWeight: 700,
    lineHeight: 1,
    textAlign: "center",
    whiteSpace: "nowrap",
    verticalAlign: "baseline",
    borderRadius: "0.25rem",
    color,
    backgroundColor,
  };

  return (
    <span ref={ref} style={badgeStyle} {...props}>
      {children}
    </span>
  );
});
