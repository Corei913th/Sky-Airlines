'use client';

import { useRef, type MouseEvent, type PointerEvent } from 'react';

const PointerKind = { MOUSE: 'mouse' } as const;
type PointerKind = (typeof PointerKind)[keyof typeof PointerKind];

// Mouse only: touch screens already swipe natively.
export function useDragScroll() {
  const drag = useRef({ x: 0, left: 0, moved: false, active: false });

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.pointerType !== PointerKind.MOUSE || event.button !== 0) return;
      const left = event.currentTarget.scrollLeft;
      drag.current = { x: event.clientX, left, moved: false, active: true };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const { x, left, active } = drag.current;
      if (!active || (!drag.current.moved && Math.abs(event.clientX - x) < 5)) return;
      const track = event.currentTarget;
      drag.current.moved = true;
      track.setPointerCapture(event.pointerId);
      // Snapping and smooth scrolling would fight the pointer.
      track.style.scrollSnapType = 'none';
      track.style.scrollBehavior = 'auto';
      track.scrollLeft = left - (event.clientX - x);
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      drag.current.active = false;
      event.currentTarget.style.scrollSnapType = '';
      event.currentTarget.style.scrollBehavior = '';
    },
    // Releasing a drag over a card must not open it.
    onClickCapture(event: MouseEvent) {
      if (!drag.current.moved) return;
      event.preventDefault();
      event.stopPropagation();
      drag.current.moved = false;
    },
    onDragStart: (event: MouseEvent) => event.preventDefault(),
  };
}
