import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { megaMenus } from '../data/navigation.js';
import { ResponsiveImage } from './ResponsiveImage.js';
export function MegaMenu({ active, onClose }) {
    if (!active)
        return null;
    return _jsx("div", { className: "mega-menu", onMouseLeave: onClose, children: _jsxs("div", { className: "mega-menu__grid", children: [megaMenus[active].map((group) => _jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: group.title }), group.items.map(([label, href]) => _jsx(Link, { to: href, onClick: onClose, children: label }, label))] }, group.title)), _jsxs(Link, { className: "mega-menu__visual", to: active === 'FOOTWEAR' ? '/collections/footwear-study' : '/collections/collection-001', onClick: onClose, children: [_jsx(ResponsiveImage, { src: `./images/editorial/mega-${active.toLowerCase()}.webp`, sizes: "35vw", alt: `${active} editorial`, width: "700", height: "500" }), _jsx("span", { children: active === 'FOOTWEAR' ? 'FOOTWEAR STUDY' : 'COLLECTION 001' })] })] }) });
}
