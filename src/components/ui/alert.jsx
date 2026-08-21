import * as React from "react";
import { cn } from "../../utils/cn";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

function Alert({ className, variant = "default", ...props }) {
  return (
    <div
      role="alert"
      className={cn(
        "relative w-full rounded-lg border p-4",
        {
          "bg-gray-50 text-gray-900 border-gray-200": variant === "default",
          "text-danger-800 border-danger-200 bg-danger-50": variant === "destructive",
          "text-success-800 border-success-200 bg-success-50": variant === "success",
          "text-warning-800 border-warning-200 bg-warning-50": variant === "warning",
        },
        className
      )}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }) {
  return (
    <h5
      className={cn("mb-1 font-medium leading-none tracking-tight", className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }) {
  return (
    <div
      className={cn("text-sm [&_p]:leading-relaxed", className)}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription };
