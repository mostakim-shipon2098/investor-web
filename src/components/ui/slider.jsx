import * as React from "react";
import { cn } from "../../utils/cn";

function Slider({ className, value, onValueChange, min = 0, max = 100, step = 1, ...props }) {
  const [internalValue, setInternalValue] = React.useState(value || [min]);
  
  React.useEffect(() => {
    if (value) setInternalValue(value);
  }, [value]);

  const handleChange = (e) => {
    const newValue = [Number(e.target.value)];
    setInternalValue(newValue);
    onValueChange?.(newValue);
  };

  return (
    <div className={cn("relative flex w-full touch-none select-none items-center", className)} {...props}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={internalValue[0]}
        onChange={handleChange}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
      />
    </div>
  );
}

export { Slider };
