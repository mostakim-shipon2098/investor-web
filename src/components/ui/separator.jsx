import * as React from "react";
import { cn } from "../../utils/cn";

function Separator({ className, orientation = "horizontal", ...props }) {
  return (
    <div
      role="none"
      className={cn(
        "shrink-0 bg-gray-200",
        orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
        className
      )}
      {...props}
    />
  );
}

export { Separator };
