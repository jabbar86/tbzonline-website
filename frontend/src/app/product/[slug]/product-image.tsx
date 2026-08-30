'use client';

import { ZoomIn, ZoomOut } from 'lucide-react';
import { useRef, useState } from 'react';

const SCALES = [1, 1.75, 2.5];

export function ProductImage({
  src,
  alt,
}: {
  src: string | null;
  alt: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(0);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const scale = SCALES[level];

  function setOriginFromPoint(clientX: number, clientY: number) {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    setOrigin({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  }

  function zoomIn() {
    setLevel((current) => Math.min(SCALES.length - 1, current + 1));
  }

  function zoomOut() {
    setLevel((current) => {
      const next = Math.max(0, current - 1);
      if (next === 0) setOrigin({ x: 50, y: 50 });
      return next;
    });
  }

  if (!src) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center bg-surface-warm text-ink-muted">
        TBZ
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={frame}
        className="aspect-[3/4] overflow-hidden bg-surface-warm"
        onClick={(event) => {
          setOriginFromPoint(event.clientX, event.clientY);
          if (level === 0) zoomIn();
          else zoomOut();
        }}
        onMouseMove={(event) => {
          if (level > 0) setOriginFromPoint(event.clientX, event.clientY);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="size-full object-cover select-none"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: `${origin.x}% ${origin.y}%`,
            cursor: level > 0 ? 'zoom-out' : 'zoom-in',
            transition: 'transform 180ms ease-out',
          }}
        />
      </div>
      <div className="absolute top-3 right-3 flex flex-col gap-2">
        <button
          type="button"
          aria-label="Zoom in"
          disabled={level >= SCALES.length - 1}
          className="flex size-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm disabled:opacity-40"
          onClick={(event) => {
            event.stopPropagation();
            zoomIn();
          }}
        >
          <ZoomIn className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          disabled={level === 0}
          className="flex size-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm disabled:opacity-40"
          onClick={(event) => {
            event.stopPropagation();
            zoomOut();
          }}
        >
          <ZoomOut className="size-5" />
        </button>
      </div>
    </div>
  );
}
