import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { brand } from '../config/brand.js';
import { OverlayPanel } from './OverlayPanel.js';
import { adminService } from '../services/admin/AdminService.js';
import { ResponsiveImage } from './ResponsiveImage.js';
const STORAGE_KEY = 'blackhope.newsletter';
const defaultPrefs = {
    men: false,
    women: true,
    footwear: false,
    stories: true
};
export function Newsletter() {
    const [email, setEmail] = useState('');
    const [joined, setJoined] = useState(false);
    const [panelOpen, setPanelOpen] = useState(false);
    const [prefs, setPrefs] = useState(defaultPrefs);
    const [footerOpen, setFooterOpen] = useState(null);
    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw)
                return;
            const saved = JSON.parse(raw);
            if (saved?.email)
                setEmail(saved.email);
            if (saved?.preferences)
                setPrefs({ ...defaultPrefs, ...saved.preferences });
            if (saved?.subscribed)
                setJoined(true);
        }
        catch { }
    }, []);
    const openPanel = (event) => {
        event.preventDefault();
        setPanelOpen(true);
    };
    const closePanel = () => setPanelOpen(false);
    const togglePref = (key) => setPrefs((current) => ({ ...current, [key]: !current[key] }));
    const selectedCount = useMemo(() => Object.values(prefs).filter(Boolean).length, [prefs]);
    const subscribe = (event) => {
        event.preventDefault();
        if (!email.trim())
            return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ email: email.trim(), preferences: prefs, subscribed: true, updatedAt: new Date().toISOString() }));
        }
        catch { }
        adminService.addNewsletterSubscriber(email.trim(), Object.entries(prefs).filter(([, enabled]) => enabled).map(([key]) => key.toUpperCase()));
        setJoined(true);
        window.setTimeout(() => setPanelOpen(false), 900);
    };
    return _jsxs("section", { className: "newsletter", children: [_jsxs("div", { className: "newsletter__intro", children: [_jsx("h3", { children: "JOIN THE BLACKHOPE NEWSLETTER" }), _jsx("p", { children: "Receive collection releases, editorial stories and selected client updates." }), _jsxs("form", { onSubmit: openPanel, children: [_jsx("label", { className: "sr-only", htmlFor: "newsletter-email", children: "Email address" }), _jsx("input", { id: "newsletter-email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "EMAIL ADDRESS *", required: true }), _jsx("button", { className: "newsletter__submit", type: "submit", "aria-label": joined ? "Manage newsletter preferences" : "Open newsletter preferences", children: "→" })] }), _jsxs("div", { className: "newsletter__social", children: [_jsx("a", { href: brand.instagram, target: "_blank", rel: "noreferrer", "aria-label": "Instagram", title: "Instagram", children: _jsx("img", { src: "./icons/social/instagram.svg", alt: "", width: "20", height: "20" }) }), _jsx("a", { href: brand.x, target: "_blank", rel: "noreferrer", "aria-label": "X", title: "X", children: _jsx("img", { src: "./icons/social/x.svg", alt: "", width: "20", height: "20" }) }), _jsx("a", { href: brand.youtube, target: "_blank", rel: "noreferrer", "aria-label": "YouTube", title: "YouTube", children: _jsx("img", { src: "./icons/social/youtube.svg", alt: "", width: "20", height: "20" }) }), _jsx("a", { href: brand.tiktok, target: "_blank", rel: "noreferrer", "aria-label": "TikTok", title: "TikTok", children: _jsx("img", { src: "./icons/social/tiktok.svg", alt: "", width: "20", height: "20" }) })] })] }), _jsxs("div", { className: `newsletter__column${footerOpen === 'contact' ? ' is-open' : ''}`, children: [_jsxs("button", { type: "button", className: "newsletter__column-toggle", "aria-expanded": footerOpen === 'contact', onClick: () => setFooterOpen((current) => current === 'contact' ? null : 'contact'), children: [_jsx("span", { children: "CONTACT" }), _jsx("em", { children: footerOpen === 'contact' ? '−' : '+' })] }), _jsxs("div", { className: "newsletter__column-links", children: [_jsxs("a", { href: `tel:${brand.contactPhone.replace(/\s+/g, '')}`, children: ["Call us ", brand.contactPhone] }), _jsx("a", { href: brand.whatsappUrl, target: "_blank", rel: "noreferrer", children: "Write on WhatsApp" }), _jsx("a", { href: `mailto:${brand.contactEmail}`, children: "Email Client Services" }), _jsx(Link, { to: "/contact", children: "Contact" }), _jsx(Link, { to: "/about", children: "FAQ" })] })] }), _jsxs("div", { className: `newsletter__column${footerOpen === 'services' ? ' is-open' : ''}`, children: [_jsxs("button", { type: "button", className: "newsletter__column-toggle", "aria-expanded": footerOpen === 'services', onClick: () => setFooterOpen((current) => current === 'services' ? null : 'services'), children: [_jsx("span", { children: "CLIENT SERVICES" }), _jsx("em", { children: footerOpen === 'services' ? '−' : '+' })] }), _jsxs("div", { className: "newsletter__column-links", children: [_jsx(Link, { to: "/shipping", children: "Online Services" }), _jsx(Link, { to: "/cart", children: "View Bag" }), _jsx(Link, { to: "/returns", children: "Returns" }), _jsx(Link, { to: "/shipping", children: "Shipping & Delivery" })] })] }), _jsxs("div", { className: `newsletter__column${footerOpen === 'house' ? ' is-open' : ''}`, children: [_jsxs("button", { type: "button", className: "newsletter__column-toggle", "aria-expanded": footerOpen === 'house', onClick: () => setFooterOpen((current) => current === 'house' ? null : 'house'), children: [_jsx("span", { children: "HOUSE" }), _jsx("em", { children: footerOpen === 'house' ? '−' : '+' })] }), _jsxs("div", { className: "newsletter__column-links", children: [_jsx(Link, { to: "/about", children: "About BLACKHOPE" }), _jsx(Link, { to: "/collections", children: "Collections" }), _jsx(Link, { to: "/new", children: "New Arrivals" }), _jsx(Link, { to: "/account", children: "Your Account" }), _jsx(Link, { to: "/admin/login", className: "newsletter__admin-access", children: "Admin Access" })] })] }), _jsxs("div", { className: `newsletter__column${footerOpen === 'legal' ? ' is-open' : ''}`, children: [_jsxs("button", { type: "button", className: "newsletter__column-toggle", "aria-expanded": footerOpen === 'legal', onClick: () => setFooterOpen((current) => current === 'legal' ? null : 'legal'), children: [_jsx("span", { children: "LEGAL" }), _jsx("em", { children: footerOpen === 'legal' ? '−' : '+' })] }), _jsxs("div", { className: "newsletter__column-links", children: [_jsx(Link, { to: "/privacy", children: "Privacy Policy" }), _jsx(Link, { to: "/cookies", children: "Cookie Policy" }), _jsx(Link, { to: "/terms", children: "Terms & Conditions" }), _jsx(Link, { to: "/cookies", children: "Manage Cookies" })] })] }), _jsx(OverlayPanel, { open: panelOpen, onClose: closePanel, side: "right", label: "Newsletter", className: "newsletter-panel", children: _jsxs("div", { className: "newsletter-panel__layout", children: [_jsxs("div", { className: "newsletter-panel__visual", children: [_jsx(ResponsiveImage, { src: "./images/collections/collection-001.webp", sizes: "(max-width: 980px) 100vw, 55vw", alt: "BLACKHOPE campaign" }), _jsxs("div", { className: "newsletter-panel__caption", children: [_jsx("span", { children: "CAMPAIGN" }), _jsx("strong", { children: "COLLECTION 001" })] })] }), _jsxs("div", { className: "newsletter-panel__formWrap", children: [_jsxs("div", { className: "newsletter-panel__head", children: [_jsx("div", { children: joined ? "SUBSCRIBED" : "NEWSLETTER" }), _jsx("button", { className: "close-button", onClick: closePanel, children: "CLOSE" })] }), _jsxs("form", { className: "newsletter-panel__form", onSubmit: subscribe, children: [_jsxs("div", { className: "newsletter-panel__intro", children: [_jsx("h4", { children: "Join the BLACKHOPE newsletter" }), _jsx("p", { children: "Receive collection drops, private previews and selected editorial updates." })] }), _jsxs("label", { className: "newsletter-panel__field", children: [_jsx("span", { children: "E-MAIL *" }), _jsx("input", { type: "email", required: true, value: email, onChange: (e) => setEmail(e.target.value), placeholder: "name@email.com" })] }), _jsxs("div", { className: "newsletter-panel__preferences", children: [_jsx("span", { children: "SELECTED INTERESTS" }), _jsxs("strong", { children: [selectedCount.toString().padStart(2, '0'), " AREAS"] }), _jsxs("div", { className: "newsletter-panel__checks", children: [_jsxs("label", { children: [_jsx("input", { type: "checkbox", checked: prefs.men, onChange: () => togglePref('men') }), _jsx("span", { children: "Men Collection" })] }), _jsxs("label", { children: [_jsx("input", { type: "checkbox", checked: prefs.women, onChange: () => togglePref('women') }), _jsx("span", { children: "Women Collection" })] }), _jsxs("label", { children: [_jsx("input", { type: "checkbox", checked: prefs.footwear, onChange: () => togglePref('footwear') }), _jsx("span", { children: "Footwear" })] }), _jsxs("label", { children: [_jsx("input", { type: "checkbox", checked: prefs.stories, onChange: () => togglePref('stories') }), _jsx("span", { children: "Editorial Stories" })] })] })] }), _jsx("button", { className: "button button--black newsletter-panel__cta", type: "submit", children: joined ? "UPDATE PREFERENCES" : "JOIN THE NEWSLETTER" }), _jsx("p", { className: "newsletter-panel__fine", children: "By joining you agree to receive marketing communications and accept the BLACKHOPE privacy policy." }), joined && _jsx("p", { className: "newsletter-panel__success", role: "status", children: "Subscription preferences saved." })] })] })] }) })] });
}
