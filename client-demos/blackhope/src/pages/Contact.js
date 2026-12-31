import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Seo } from '../components/Seo.js';
import { brand } from '../config/brand.js';
import { adminService } from '../services/admin/AdminService.js';
export default function Contact() {
    const [sent, setSent] = useState(false);
    const submit = (e) => { e.preventDefault(); const form = new FormData(e.currentTarget); adminService.addContactMessage({ name: form.get('name'), email: form.get('email'), subject: form.get('subject'), message: form.get('message') }); setSent(true); };
    return _jsxs(_Fragment, { children: [_jsx(Seo, { title: "Contact", description: "Contact BLACKHOPE client services.", path: "/contact" }), _jsxs("section", { className: "service-page", children: [_jsxs("div", { children: [_jsx("p", { className: "eyebrow", children: "CLIENT SERVICES" }), _jsx("h1", { children: "CONTACT" }), _jsx("p", { children: "For product, delivery and return enquiries, contact our client service team." }), _jsx("a", { href: `mailto:${brand.contactEmail}`, className: "text-link", children: brand.contactEmail.toUpperCase() })] }), sent ? _jsx("p", { className: "service-confirmation", children: "YOUR MESSAGE HAS BEEN RECEIVED." }) : _jsxs("form", { onSubmit: submit, className: "service-form", children: [_jsxs("label", { children: ["NAME", _jsx("input", { name: "name", required: true })] }), _jsxs("label", { children: ["EMAIL", _jsx("input", { name: "email", type: "email", required: true })] }), _jsxs("label", { children: ["SUBJECT", _jsx("input", { name: "subject", required: true })] }), _jsxs("label", { children: ["MESSAGE", _jsx("textarea", { name: "message", rows: 6, required: true })] }), _jsx("button", { className: "button button--black", children: "SEND" })] })] })] });
}
