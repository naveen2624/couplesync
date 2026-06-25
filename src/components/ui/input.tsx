import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-12 w-full rounded-xl2 glass px-4 text-[15px] text-white placeholder:text-muted focus-ring",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
