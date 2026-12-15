"use client";

import * as React from "react";
import { Barcode, Camera, MagnifyingGlass } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FoodCatalogItem } from "@/features/nutrition/food-catalog";

interface BarcodeScannerProps {
  onFound: (item: FoodCatalogItem) => void;
}

export function BarcodeScanner({ onFound }: BarcodeScannerProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [manualCode, setManualCode] = React.useState("");
  const [lookingUp, setLookingUp] = React.useState(false);

  const lookupCode = React.useCallback(
    async (code: string) => {
      const cleaned = code.trim();
      if (!cleaned) return;
      setLookingUp(true);
      try {
        const res = await fetch(
          `/api/nutrition/barcode?code=${encodeURIComponent(cleaned)}`
        );
        const data = await res.json();
        if (data?.item) {
          onFound(data.item);
        } else {
          setCameraError(`No nutrition record found for barcode ${cleaned}.`);
        }
      } catch {
        setCameraError("Could not reach barcode database.");
      } finally {
        setLookingUp(false);
      }
    },
    [onFound]
  );

  React.useEffect(() => {
    if (!cameraActive || !videoRef.current) return;
    let cancelled = false;
    let controlsStop: (() => void) | undefined;

    void (async () => {
      try {
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current!,
          (result) => {
            if (!cancelled && result) {
              const text = result.getText();
              controls.stop();
              setCameraActive(false);
              void lookupCode(text);
            }
          }
        );
        controlsStop = () => controls.stop();
      } catch {
        if (!cancelled) {
          setCameraError(
            "Camera permission denied or unavailable. Enter EAN/UPC barcode below."
          );
          setCameraActive(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controlsStop?.();
    };
  }, [cameraActive, lookupCode]);

  return (
    <div className="space-y-3.5">
      {cameraActive ? (
        <div className="relative overflow-hidden rounded-xl border border-border bg-black aspect-video">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            muted
            playsInline
          />
          <div className="pointer-events-none absolute inset-6 rounded-lg border-2 border-primary/80" />
          <button
            type="button"
            onClick={() => setCameraActive(false)}
            className="absolute right-2.5 top-2.5 rounded-md bg-black/70 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
          >
            Stop Camera
          </button>
        </div>
      ) : (
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => {
            setCameraError(null);
            setCameraActive(true);
          }}
        >
          <Camera weight="bold" className="h-4 w-4" />
          Open Live Camera Scanner
        </Button>
      )}

      {cameraError ? (
        <p className="text-xs font-medium text-status-recover">{cameraError}</p>
      ) : null}

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Barcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Type EAN-13 / UPC barcode..."
            className="pl-9 num"
          />
        </div>
        <Button
          onClick={() => void lookupCode(manualCode)}
          disabled={lookingUp || !manualCode.trim()}
        >
          <MagnifyingGlass weight="bold" className="h-4 w-4" />
          {lookingUp ? "..." : "Lookup"}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-[11px] text-muted-foreground">Sample codes:</span>
        {[
          { code: "0748927024081", label: "Whey Isolate" },
          { code: "0080000006725", label: "Skipjack Tuna" },
        ].map((sample) => (
          <button
            key={sample.code}
            type="button"
            onClick={() => {
              setManualCode(sample.code);
              void lookupCode(sample.code);
            }}
            className="num rounded-md border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground hover:border-primary cursor-pointer"
          >
            {sample.label} ({sample.code})
          </button>
        ))}
      </div>
    </div>
  );
}
