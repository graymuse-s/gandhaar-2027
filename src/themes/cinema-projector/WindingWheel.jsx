import { useEffect, useRef, useState } from 'react';

function normalizeDelta(rad) {
  let d = rad;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Genuine circular pointer-drag winding wheel hotspot overlaid directly on the 3D flywheel.
// - Uses pointer events + safe pointer capture + window drag fallback + touch-action: none
// - Wraps +180° <-> -180° cleanly
// - Ignores large accidental jumps & tiny jitter
// - Simple clicks NEVER advance winding progress
export default function WindingWheel({
  bounds,
  progress = 0,
  accent = '#2ee58a',
  disabled = false,
  onStartDrag,
  onWindingDelta,
  onEndDrag,
}) {
  const dragRef = useRef({ active: false, lastAngle: 0, pointerId: null });
  const zoneRef = useRef(null);
  const callbacksRef = useRef({ onWindingDelta, onEndDrag });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    callbacksRef.current = { onWindingDelta, onEndDrag };
  }, [onWindingDelta, onEndDrag]);

  const cx = Number.isFinite(bounds?.cx) ? bounds.cx : 220;
  const cy = Number.isFinite(bounds?.cy) ? bounds.cy : 148;
  const radius = Math.max(72, Math.min(130, Number.isFinite(bounds?.radius) ? bounds.radius : 96));
  const ringR = radius * 0.96;
  const circumference = 2 * Math.PI * ringR;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, progress)));

  const getAngleFromCenter = (clientX, clientY) => {
    const el = zoneRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const ox = rect.left + rect.width * 0.5;
    const oy = rect.top + rect.height * 0.5;
    return Math.atan2(clientY - oy, clientX - ox);
  };

  // Track pointer movement across window while dragging so fast winding never loses grip
  useEffect(() => {
    if (!isDragging || disabled) return undefined;

    const onMove = (e) => {
      if (!dragRef.current.active) return;
      if (dragRef.current.pointerId !== null && e.pointerId !== dragRef.current.pointerId) return;

      const currentAngle = getAngleFromCenter(e.clientX, e.clientY);
      const delta = normalizeDelta(currentAngle - dragRef.current.lastAngle);
      dragRef.current.lastAngle = currentAngle;

      const absDelta = Math.abs(delta);
      // Reject micro-jitter and large accidental jumps (e.g. crossing center)
      if (absDelta < 0.004 || absDelta > 0.78) return;

      callbacksRef.current.onWindingDelta?.(absDelta, delta);
    };

    const onUp = (e) => {
      if (!dragRef.current.active) return;
      if (dragRef.current.pointerId !== null && e.pointerId !== dragRef.current.pointerId) return;
      try {
        zoneRef.current?.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore if capture was already released
      }
      dragRef.current.active = false;
      dragRef.current.pointerId = null;
      setIsDragging(false);
      callbacksRef.current.onEndDrag?.();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isDragging, disabled]);

  const handlePointerDown = (e) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();

    const el = zoneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dist = Math.hypot(
      e.clientX - (rect.left + rect.width * 0.5),
      e.clientY - (rect.top + rect.height * 0.5)
    );
    // Ignore clicks outside the circular wheel area
    if (dist > rect.width * 0.56) return;

    try {
      el.setPointerCapture?.(e.pointerId);
    } catch {
      // Safe fallback for environments rejecting synthetic capture
    }

    dragRef.current = {
      active: true,
      lastAngle: getAngleFromCenter(e.clientX, e.clientY),
      pointerId: e.pointerId,
    };
    setIsDragging(true);
    onStartDrag?.();
  };

  const size = radius * 2.25;

  return (
    <div
      ref={zoneRef}
      className={`cp2-wheel-hotspot${isDragging ? ' is-dragging' : ''}${disabled ? ' is-disabled' : ''}`}
      style={{
        left: `${cx}px`,
        top: `${cy}px`,
        width: `${size}px`,
        height: `${size}px`,
        '--cp2-wheel-accent': accent,
      }}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Drag in a circle to wind the projector wheel"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      onPointerDown={handlePointerDown}
    >
      <svg
        className="cp2-wheel-svg"
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        {/* Subtle dashed guide circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={ringR}
          fill="none"
          stroke={accent}
          strokeOpacity="0.28"
          strokeWidth="2"
          strokeDasharray="6 8"
        />

        {/* Dynamic energy progress ring synced to actual circular rotation */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={ringR}
          fill="none"
          stroke={accent}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: `drop-shadow(0 0 8px ${accent})` }}
        />

        {/* Curved directional arrow communicating circular winding motion */}
        {!disabled && progress < 0.98 && (
          <g
            className="cp2-wheel-arrow-spin"
            transform={`translate(${size / 2} ${size / 2})`}
          >
            <path
              d={`M 0 ${-(ringR + 10)} A ${ringR + 10} ${ringR + 10} 0 0 1 ${ringR + 10} 0`}
              fill="none"
              stroke="#fff4d2"
              strokeOpacity={isDragging ? 0.95 : 0.72}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <polygon
              points={`${ringR + 10},8 ${ringR + 3},-5 ${ringR + 17},-5`}
              fill="#fff4d2"
              fillOpacity={isDragging ? 0.95 : 0.78}
            />
          </g>
        )}
      </svg>
    </div>
  );
}
