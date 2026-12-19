// Adapted from the shadcn/ui Skeleton (MIT). See THIRD_PARTY.md.
import type { ComponentProps } from "react";
export function Skeleton({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={"animate-pulse rounded-md bg-slate-400/20 " + className}
      {...props}
    />
  );
}
