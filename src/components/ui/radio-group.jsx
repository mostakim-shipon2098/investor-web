import * as React from "react";
import { cn } from "../../utils/cn";

function RadioGroup({ className, children, ...props }) {
  return (
    <div
      role="radiogroup"
      className={cn("grid gap-2", className)}
      {...props}
    >
      {children}
    </div>
  );
}

function RadioGroupItem({ className, id, ...props }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={props.checked}
      id={id}
      className={cn(
        "aspect-square h-4 w-4 rounded-full border border-gray-300 text-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        props.checked && "border-primary-600",
        className
      )}
      {...props}
    >
      {props.checked && (
        <div className="flex items-center justify-center">
          <div className="h-2 w-2 rounded-full bg-primary-600" />
        </div>
      )}
    </button>
  );
}

export { RadioGroup, RadioGroupItem };
