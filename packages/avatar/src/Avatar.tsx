import type { CSSProperties, ImgHTMLAttributes } from "react";

export type PrxAvatarSize = "sm" | "md" | "lg" | "xl";

export interface PrxAvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "size"> {
  size?: PrxAvatarSize;
  name?: string;
  cursor?: "pointer" | "default";
  fallback?: string;
  src: string;
}

const sizes: Record<PrxAvatarSize, number> = {
  sm: 24,
  md: 32,
  lg: 40,
  xl: 64,
};

export function PrxAvatar({ size = "md", cursor = "pointer", name, fallback, src, alt, ...props }: PrxAvatarProps) {
  const initials =
    fallback ??
    name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  const avatarStyle: CSSProperties = {
    width: sizes[size],
    height: sizes[size],
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: "50%",
    background: "var(--color-neutral-200)",
    color: "var(--color-neutral-700)",
    fontWeight: 600,
    fontSize: sizes[size] / 2.5,
    userSelect: "none",
    cursor: cursor,
  };

  const imageStyle: CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };

  return <div style={avatarStyle}>{src ? <img src={src} alt={alt ?? name} style={imageStyle} {...props} /> : <span>{initials}</span>}</div>;
}
