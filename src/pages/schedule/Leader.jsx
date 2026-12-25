import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** The old film "3, 2, 1" countdown shown while a ticket opens. Tap or press any key to skip. */
export default function Leader({ title, onDone }) {
    const [count, setCount] = useState(3);

    useEffect(() => {
        const id = setTimeout(() => (count > 1 ? setCount(count - 1) : onDone()), 380);
        return () => clearTimeout(id);
    }, [count, onDone]);

    useEffect(() => {
        window.addEventListener("keydown", onDone);
        return () => window.removeEventListener("keydown", onDone);
    }, [onDone]);

    return createPortal(
        <div className="gt-leader" onClick={onDone} role="status">
            <div className="gt-dial">
                <span key={`sweep-${count}`} className="gt-sweep" />
                <b>{count}</b>
            </div>
            <p>{title}</p>
            <small>Tap to skip</small>
        </div>,
        document.body
    );
}
