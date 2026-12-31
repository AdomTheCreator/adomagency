import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useRef } from 'react';
import { useBodyLock } from '../hooks/useBodyLock.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
export function OverlayPanel({ open, onClose, side = 'right', className = '', label, children }) {
    const ref = useRef(null);
    const close = useCallback(() => onClose(), [onClose]);
    useBodyLock(open);
    useFocusTrap(ref, open, close);
    if (!open)
        return null;
    return _jsxs("div", { className: `overlay overlay--${side}`, "aria-hidden": !open, children: [_jsx("button", { className: "overlay__backdrop", "aria-label": `Close ${label}`, onClick: onClose }), _jsx("div", { ref: ref, className: `overlay__panel ${className}`, role: "dialog", "aria-modal": "true", "aria-label": label, children: children })] });
}
