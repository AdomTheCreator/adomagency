import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { brand } from '../config/brand.js';
import { Newsletter } from './Newsletter.js';
export function Footer() {
    return _jsxs("footer", { className: "footer", children: [_jsx(Newsletter, {}), _jsxs("div", { className: "footer__bottom footer__bottom--simple", children: [_jsx("span", { children: `${brand.copyright} · ${brand.contactEmail}` }), _jsxs("span", { className: "footer__utility", children: [brand.countryLabel, " · ", brand.currency] })] })] });
}
