import * as React from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * A native select dressed like Input. Native rather than a Radix listbox: it
 * posts with the form, works before hydration, and on a phone opens the
 * system picker, which is what a plant buyer on site expects.
 */
function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className={cn("relative", className)}>
      <select
        data-slot="native-select"
        className="w-full min-w-0 appearance-none rounded-lg border border-ink-200 bg-white py-3 pr-10 pl-4 text-base text-ink-900 transition-colors focus-visible:border-green-600 disabled:pointer-events-none disabled:opacity-50 md:text-sm"
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-600"
      />
    </div>
  );
}

export { NativeSelect };
