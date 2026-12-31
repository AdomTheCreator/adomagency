import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Link } from 'react-router-dom';
const KEY = 'blackhope:cookie-consent:v2';
export function CookieConsent() {
    const [choice, setChoice] = useState(() => localStorage.getItem(KEY));
    const [manage, setManage] = useState(false);
    const [analytics, setAnalytics] = useState(false);
    const [marketing, setMarketing] = useState(false);
    if (choice)
        return null;
    const save = (next) => {
        const payload = next === 'custom'
            ? { mode: 'custom', analytics, marketing }
            : { mode: next, analytics: next === 'accepted', marketing: next === 'accepted' };
        localStorage.setItem(KEY, JSON.stringify(payload));
        setChoice(next);
    };
    return _jsxs('aside', { className: `cookie-banner${manage ? ' cookie-banner--manage' : ''}`, 'aria-label': 'Cookie preferences', children: [_jsxs('div', { className: 'cookie-banner__copy', children: [_jsx('p', { className: 'cookie-banner__lead', children: 'In addition to strictly necessary cookies required for site operation, BLACKHOPE may use cookies and similar technologies to remember your preferences, improve site performance and support more relevant content and communications.' }), _jsx('p', { children: 'You can accept all cookies, allow only strictly necessary cookies, or open cookie settings to customise optional analytics and marketing preferences. You can review or update your choices at any time.' }), _jsxs('p', { className: 'cookie-banner__legal', children: ['For more information about the technologies used on this site, please consult our ', _jsx(Link, { to: '/cookies', children: 'Cookie Policy' }), '.'] })] }), manage && _jsxs('div', { className: 'cookie-banner__manage', children: [_jsxs('label', { children: [_jsx('input', { type: 'checkbox', checked: true, disabled: true }), _jsxs('span', { children: [_jsx('strong', { children: 'STRICTLY NECESSARY' }), _jsx('small', { children: 'Required for core site functionality.' })] })] }), _jsxs('label', { children: [_jsx('input', { type: 'checkbox', checked: analytics, onChange: (e) => setAnalytics(e.target.checked) }), _jsxs('span', { children: [_jsx('strong', { children: 'ANALYTICS' }), _jsx('small', { children: 'Helps us understand usage and improve the experience.' })] })] }), _jsxs('label', { children: [_jsx('input', { type: 'checkbox', checked: marketing, onChange: (e) => setMarketing(e.target.checked) }), _jsxs('span', { children: [_jsx('strong', { children: 'MARKETING' }), _jsx('small', { children: 'Supports editorial recommendations and campaign relevance.' })] })] })] }), _jsxs('div', { className: 'cookie-banner__actions', children: [_jsx('button', { className: 'cookie-banner__link', onClick: () => setManage((value) => !value), children: manage ? 'HIDE SETTINGS' : 'COOKIE SETTINGS' }), _jsx('button', { className: 'cookie-banner__button cookie-banner__button--ghost', onClick: () => save('essential'), children: 'ACCEPT STRICTLY NECESSARY ONLY' }), manage
                    ? _jsx('button', { className: 'cookie-banner__button cookie-banner__button--light', onClick: () => save('custom'), children: 'SAVE PREFERENCES' })
                    : null, _jsx('button', { className: 'cookie-banner__button cookie-banner__button--solid', onClick: () => save('accepted'), children: 'ACCEPT ALL COOKIES' })] })] });
}
