"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function Truncate({
  children,
  tooltip,
  lines = 1,
  side = "bottom",
  align = "start",
  className,
  tooltipClassName,
}: {
  children: ReactNode;
  // Custom tooltip body — defaults to `children`. Use it when the reveal isn't
  // just the same string (e.g. a bulleted list of assignees).
  tooltip?: ReactNode;
  lines?: number;
  side?: React.ComponentProps<typeof TooltipContent>["side"];
  align?: React.ComponentProps<typeof TooltipContent>["align"];
  className?: string;
  tooltipClassName?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [clipped, setClipped] = useState(false);

  function isClipped() {
    const el = ref.current;
    if (!el) return false;
    return lines > 1
      ? el.scrollHeight > el.clientHeight + 1
      : el.scrollWidth > el.clientWidth + 1;
  }

  function handlePointerEnter() {
    setClipped(isClipped());
  }

  return (

    <Tooltip open={open} onOpenChange={setOpen} delayDuration={300}>
      <TooltipTrigger asChild>
        <span
          ref={ref}
          onPointerEnter={handlePointerEnter}
          className={cn(
            "block max-w-full min-w-0",
            lines === 1 && "truncate",
            lines > 1 && "overflow-hidden whitespace-normal",
            clipped && "cursor-pointer",
            className
          )}
          style={
            lines > 1
              ? {
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: lines,
                }
              : undefined
          }
        >
          {children}
        </span>
      </TooltipTrigger>
    
      {clipped && (
        <TooltipContent
          side={side}
          align={align}
          sideOffset={0}
          className={cn(
            "max-w-sm whitespace-normal wrap-break-word",
            tooltipClassName
          )}
        >
          {tooltip ?? children}
        </TooltipContent>
      )}
    </Tooltip>
  );
}
