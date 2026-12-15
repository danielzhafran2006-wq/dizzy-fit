"use client";

import * as React from "react";
import { Drawer } from "vaul";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

interface DrawerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function DrawerSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
}: DrawerSheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[1px]" />
        <Drawer.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] w-full max-w-xl flex-col rounded-t-2xl border border-border bg-card text-card-foreground outline-none",
            className
          )}
        >
          <div className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-border-strong" />
          <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-3.5">
            <div>
              <Drawer.Title className="text-base font-bold tracking-tight text-foreground">
                {title}
              </Drawer.Title>
              {description ? (
                <Drawer.Description className="text-xs text-muted-foreground mt-0.5">
                  {description}
                </Drawer.Description>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close sheet"
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <X weight="bold" className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
