import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo.js';
export default function NotFound() { return _jsxs(_Fragment, { children: [_jsx(Seo, { title: "404", description: "Page not found.", path: "/404" }), _jsxs("section", { className: "not-found", children: [_jsx("span", { children: "404" }), _jsx("h1", { children: "PAGE NOT FOUND" }), _jsx(Link, { to: "/", className: "text-link", children: "RETURN HOME" })] })] }); }
