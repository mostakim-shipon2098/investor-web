import * as React from "react";
import { cn } from "../../utils/cn";

function Progress({ className, value, ...props }) {
  return (
    <div
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-gray-200", className)}
      {...props}
    >
      <div
        className="h-full bg-primary-600 transition-all duration-500 ease-in-out"
        style={{ width: `${Math.min(100, Math.max(0, value || 0))}%` }}
      />
    </div>
  );
}

export { Progress };
