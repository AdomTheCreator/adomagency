import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo, useState } from 'react';
const UIContext = createContext(null);
export function UIProvider({ children }) {
    const [overlay, setOverlay] = useState(null);
    const value = useMemo(() => ({ overlay, open: setOverlay, close: () => setOverlay(null) }), [overlay]);
    return _jsx(UIContext.Provider, { value: value, children: children });
}
export function useUI() {
    const value = useContext(UIContext);
    if (!value)
        throw new Error('useUI must be used within UIProvider');
    return value;
}
