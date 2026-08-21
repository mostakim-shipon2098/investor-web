import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "./button";

function ErrorState({ title, description, onRetry, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4 text-center", className)}>
      <div className="mb-4 p-3 rounded-full bg-danger-50">
        <AlertCircle className="w-8 h-8 text-danger-600" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title || "Something went wrong"}</h3>
      {description && <p className="text-sm text-gray-500 mb-4 max-w-sm">{description}</p>}
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="mt-2">
          <RefreshCw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      )}
    </div>
  );
}

export { ErrorState };
