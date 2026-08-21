import * as React from "react";
import { cn } from "../../utils/cn";

function TooltipProvider({ children }) {
  return children;
}

function Tooltip({ children }) {
  return <div className="relative inline-block">{children}</div>;
}

function TooltipTrigger({ children }) {
  return children;
}

function TooltipContent({ children, className, side = "top", ...props }) {
  return (
    <div
      className={cn(
        "absolute z-50 overflow-hidden rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-950 shadow-md animate-in fade-in-0 zoom-in-95",
        side === "top" && "bottom-full left-1/2 -translate-x-1/2 mb-2",
        side === "bottom" && "top-full left-1/2 -translate-x-1/2 mt-2",
        side === "left" && "right-full top-1/2 -translate-y-1/2 mr-2",
        side === "right" && "left-full top-1/2 -translate-y-1/2 ml-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
