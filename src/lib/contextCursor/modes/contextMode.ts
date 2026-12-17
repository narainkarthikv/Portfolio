import { TweenLite } from 'gsap';
import { isElHasProperty } from '../chunks';
import propNames from '../propNames';

const contextMode = (
  cursor: HTMLElement,
  props: CProps
) => {
  let isHovered: boolean = false;
  let cursorReady = false;
  let cursorTarget: HTMLElement = null;
  let pointerX = 0;
  let pointerY = 0;
  let targetResizeObserver: ResizeObserver | null = null;

  const getCursorBorderRadius = (element: HTMLElement) => {
    const size = Math.min(element.clientWidth, element.clientHeight);
    const radiusToken = window.getComputedStyle(element).borderRadius.split(/[ /]+/)[0];
    const parsedRadius = Number.parseFloat(radiusToken);
    const targetRadius = radiusToken.endsWith('%')
      ? (size * parsedRadius) / 100
      : parsedRadius;
    return Math.max(Number.isFinite(targetRadius) ? targetRadius : 0, Math.min(8, size / 2));
  };

  const syncCursorToTarget = () => {
    if (!cursorTarget) return;
    const rect = cursorTarget.getBoundingClientRect();
    const padding = isElHasProperty(cursorTarget, propNames.noPadding)
      ? 0
      : props.hoverPadding;

    TweenLite.to(cursor, props.transitionSpeed, {
      x: rect.left - padding,
      y: rect.top - padding,
      borderRadius: getCursorBorderRadius(cursorTarget) + padding,
      width: rect.width + padding * 2,
      height: rect.height + padding * 2,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const findCursorTarget = (target: EventTarget | null) =>
    target instanceof Element
      ? (target.closest(`[${propNames.dataAttr}]`) as HTMLElement | null)
      : null;

  const refreshCursorTarget = () => {
    const nextTarget = findCursorTarget(document.elementFromPoint(pointerX, pointerY));
    if (nextTarget === cursorTarget) {
      if (nextTarget) syncCursorToTarget();
      return;
    }

    if (cursorTarget) handleMouseOut(pointerX, pointerY);
    if (nextTarget) handleMouseOver(nextTarget);
  };

  const observeCursorTarget = () => {
    targetResizeObserver?.disconnect();
    if (!cursorTarget || !('ResizeObserver' in window)) return;

    targetResizeObserver = new ResizeObserver(() => refreshCursorTarget());
    let element: HTMLElement | null = cursorTarget;
    while (element && element !== document.documentElement) {
      targetResizeObserver.observe(element);
      element = element.parentElement;
    }
  };

  const moveCursor = (e: MouseEvent) => {
    if (!cursorReady) {
      TweenLite.set(cursor, {
        x: e.clientX - props.radius / 2,
        y: e.clientY - props.radius / 2,
      });
      cursorReady = true;
      document.documentElement.classList.add('custom-cursor-ready');
    }
    // Once a target is hovered, the clear outline stays wrapped around its
    // bounds. Pointer movement no longer shifts or resizes the target overlay.
    if (!isHovered) {
      TweenLite.to(cursor, props.transitionSpeed, {
        x: e.clientX - props.radius / 2,
        y: e.clientY - props.radius / 2,
        overwrite: 'auto',
      });
    }
  };

  const handleMouseOver = (target: HTMLElement) => {
    isHovered = true;
    cursorTarget = target;
    // Hover expands the cursor into a clear outline; remove any inline sheen
    // left by an earlier interaction rather than adding a glass highlight.
    cursor.style.backgroundImage = 'none';
    TweenLite.to(cursor, Math.max(props.transitionSpeed, 0.38), {
      scale: 1.025,
      ease: 'elastic.out(1, 0.75)',
      overwrite: 'auto',
    });
    TweenLite.to(cursorTarget, Math.max(props.transitionSpeed, 0.38), {
      scale: 1.025,
      ease: 'elastic.out(1, 0.75)',
      overwrite: 'auto',
    });

    if (isElHasProperty(cursorTarget, propNames.lift)) {
      cursor.classList.add('c-cursor-lift_active');
    } else {
      cursor.classList.add('c-cursor_active');
    }
    observeCursorTarget();
    syncCursorToTarget();
  };

  const handleMouseOut = (x: number, y: number) => {
    isHovered = false;
    cursor.classList.remove('c-cursor_active');
    cursor.classList.remove('c-cursor-lift_active');
    const target = cursorTarget;
    targetResizeObserver?.disconnect();

    TweenLite.to(cursor, props.transitionSpeed, {
      x: x - props.radius / 2,
      y: y - props.radius / 2,
      width: props.radius,
      height: props.radius,
      borderRadius: '100px',
      scale: 1,
      ease: 'power2.out',
      backgroundImage: 'none',
      overwrite: 'auto',
    });
    if (target) {
      TweenLite.to(target, Math.max(props.transitionSpeed, 0.3), {
        scale: 1,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    cursorTarget = null;
  };

  // Delegate hover handling so controls cloned from case study templates are
  // interactive too, without observing or rebinding the DOM after each flip.
  document.addEventListener('mouseover', (event: MouseEvent) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    const target = findCursorTarget(event.target);
    if (!target) return;
    if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) {
      return;
    }
    if (cursorTarget === target) return;
    if (cursorTarget) handleMouseOut(pointerX, pointerY);
    handleMouseOver(target);
  });

  document.addEventListener('mouseout', (event: MouseEvent) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    const target = findCursorTarget(event.target);
    if (!target || target !== cursorTarget) return;
    if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) {
      return;
    }
    handleMouseOut(pointerX, pointerY);
  });

  document.addEventListener('customcursor:refresh', () => {
    refreshCursorTarget();
  });

  window.addEventListener('scroll', () => {
    refreshCursorTarget();
  }, { passive: true, capture: true });

  // Event listeners
  document.addEventListener('mousewheel', (e: WheelEvent) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    handleMouseOut(pointerX, pointerY);
  });

  document.addEventListener('mousemove', (e: MouseEvent) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    moveCursor(e);
  });

};

export default contextMode;
