import { useRef, useState } from "react";
import { AccessoryArt } from "./Bubbly";
import { ITEM_ORDER, ITEMS } from "./rounds";

/**
 * Interactive Wardrobe Rack supporting:
 * - Drag & drop (mouse + touch) with springy swinging ghost
 * - Tap-to-select fallback
 * - Full keyboard navigation (Enter / Space)
 * - Hint pulse highlighting after 2 retakes
 */
export default function Wardrobe({
  worn,
  requiredKeys = [],
  hintActive = false,
  disabled = false,
  stageRef,
  onDropItem,
  onPickPop,
  onDragZoneChange,
}) {
  const [ghost, setGhost] = useState(null); // { key, x, y, tilt }
  const dragRef = useRef(null);

  const handlePointerDown = (e, key) => {
    if (disabled) return;
    onPickPop?.();
    dragRef.current = {
      key,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      dragging: false,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e, key) => {
    const d = dragRef.current;
    if (!d || d.key !== key) return;
    const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    if (!d.dragging && dist > 10) {
      d.dragging = true;
      onDragZoneChange?.(ITEMS[key]?.zone || "body");
    }
    if (d.dragging) {
      const dx = e.clientX - d.lastX;
      d.lastX = e.clientX;
      const tilt = Math.max(-22, Math.min(22, dx * 1.4 + 6));
      setGhost({ key, x: e.clientX, y: e.clientY, tilt });
    }
  };

  const handlePointerUp = (e, key) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d || d.key !== key) return;

    if (d.dragging) {
      setGhost(null);
      onDragZoneChange?.(null);
      const stageRect = stageRef?.current?.getBoundingClientRect();
      if (
        stageRect &&
        e.clientY >= stageRect.top - 40 &&
        e.clientY <= stageRect.bottom + 24 &&
        e.clientX >= stageRect.left - 24 &&
        e.clientX <= stageRect.right + 24
      ) {
        onDropItem?.(key);
      }
    } else if (!disabled) {
      // Tap fallback!
      onDropItem?.(key);
    }
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
    setGhost(null);
    onDragZoneChange?.(null);
  };

  return (
    <>
      <div className={`bbl-rack${disabled ? " is-disabled" : ""}`} role="toolbar" aria-label="Bubbly's wardrobe rack">
        {ITEM_ORDER.map((key) => {
          const item = ITEMS[key];
          const isWorn = worn.has(key);
          const isHint = hintActive && requiredKeys.includes(key) && !isWorn;
          return (
            <button
              key={key}
              type="button"
              data-k={key}
              className={`bbl-item${isWorn ? " is-worn" : ""}${isHint ? " is-hint" : ""}`}
              disabled={disabled || isWorn}
              aria-label={`${item.label}${isWorn ? " (already worn)" : isHint ? " (suggested)" : ""}`}
              onPointerDown={(e) => handlePointerDown(e, key)}
              onPointerMove={(e) => handlePointerMove(e, key)}
              onPointerUp={(e) => handlePointerUp(e, key)}
              onPointerCancel={handlePointerCancel}
              onClick={(e) => {
                // Keyboard activation (Enter / Space)
                if (e.detail === 0 && !disabled && !isWorn) {
                  onDropItem?.(key);
                }
              }}
            >
              <svg viewBox={item.viewBox} aria-hidden="true">
                <AccessoryArt id={key} />
              </svg>
              <small>{item.label}</small>
            </button>
          );
        })}
      </div>

      {/* Springy swinging drag ghost following pointer */}
      {ghost && (
        <svg
          className="bbl-drag-ghost"
          viewBox={ITEMS[ghost.key].viewBox}
          style={{
            left: `${ghost.x}px`,
            top: `${ghost.y}px`,
            transform: `translate(-50%, -50%) rotate(${ghost.tilt}deg)`,
          }}
          aria-hidden="true"
        >
          <AccessoryArt id={ghost.key} />
        </svg>
      )}
    </>
  );
}
