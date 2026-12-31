import { useEffect } from 'react';
const selector = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
export function useFocusTrap(ref, active, onEscape) {
    useEffect(() => {
        if (!active || !ref.current)
            return;
        const root = ref.current;
        const previous = document.activeElement;
        const focusables = () => Array.from(root.querySelectorAll(selector)).filter((el) => !el.hasAttribute('hidden'));
        const first = focusables()[0];
        first?.focus();
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                onEscape?.();
                return;
            }
            if (event.key !== 'Tab')
                return;
            const nodes = focusables();
            if (!nodes.length)
                return;
            const firstNode = nodes[0];
            const lastNode = nodes[nodes.length - 1];
            if (event.shiftKey && document.activeElement === firstNode) {
                event.preventDefault();
                lastNode.focus();
            }
            if (!event.shiftKey && document.activeElement === lastNode) {
                event.preventDefault();
                firstNode.focus();
            }
        };
        root.addEventListener('keydown', onKeyDown);
        return () => {
            root.removeEventListener('keydown', onKeyDown);
            previous?.focus();
        };
    }, [active, onEscape, ref]);
}
