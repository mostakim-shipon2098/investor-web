import * as React from "react";
import { cn } from "../../utils/cn";
import { ChevronDown, Check } from "lucide-react";

function DropdownMenu({ children }) {
  return <div className="relative inline-block text-left">{children}</div>;
}

function DropdownMenuTrigger({ children, asChild = false, ...props }) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, props);
  }
  return <button {...props}>{children}</button>;
}

function DropdownMenuContent({ children, className, align = "right", ...props }) {
  return (
    <div
      className={cn(
        "absolute z-50 min-w-[8rem] overflow-hidden rounded-md border border-gray-200 bg-white text-gray-950 shadow-md",
        align === "right" ? "right-0" : "left-0",
        "mt-2",
        className
      )}
      {...props}
    >
      <div className="p-1">{children}</div>
    </div>
  );
}

function DropdownMenuItem({ children, className, ...props }) {
  return (
    <button
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-gray-100 focus:bg-gray-100",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function DropdownMenuSeparator({ className, ...props }) {
  return <div className={cn("h-px bg-gray-200 my-1", className)} {...props} />;
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
};
