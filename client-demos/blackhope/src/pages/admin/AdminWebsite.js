import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from 'react/jsx-runtime';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/admin/AdminService.js';
import { AdminPageHead } from '../../components/admin/AdminUI.js';

const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;

const convertImageToWebp = (file, maxWidth = 2400, quality = 0.86) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
        const image = new Image();
        image.onerror = reject;
        image.onload = () => {
            const scale = Math.min(1, maxWidth / image.naturalWidth);
            const width = Math.max(1, Math.round(image.naturalWidth * scale));
            const height = Math.max(1, Math.round(image.naturalHeight * scale));
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const context = canvas.getContext('2d');
            if (!context) {
                reject(new Error('CANVAS_UNAVAILABLE'));
                return;
            }
            context.drawImage(image, 0, 0, width, height);
            const webp = canvas.toDataURL('image/webp', quality);
            if (!String(webp).startsWith('data:image/webp')) {
                reject(new Error('WEBP_UNSUPPORTED'));
                return;
            }
            resolve({ src: webp, width, height });
        };
        image.src = reader.result;
    };
    reader.readAsDataURL(file);
});

function WebsiteImageField({
    image,
    alt,
    onImage,
    onAlt,
    title,
    recommendation,
    maxWidth = 2400,
    aspect = 'wide',
    setNotice
}) {
    const upload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setNotice('SELEZIONA UN FILE IMMAGINE VALIDO.');
            return;
        }
        if (file.size > MAX_UPLOAD_SIZE) {
            setNotice('IMMAGINE TROPPO GRANDE. USA UN FILE SORGENTE FINO A 10 MB.');
            return;
        }

        try {
            const converted = await convertImageToWebp(file, maxWidth);
            onImage(converted.src);
            setNotice(`${title.toUpperCase()} CONVERTITA IN WEBP · ${converted.width}×${converted.height}px. SALVA LA SEZIONE PER PUBBLICARLA LOCALMENTE.`);
        } catch {
            setNotice('IMPOSSIBILE CONVERTIRE L’IMMAGINE IN WEBP.');
        }
    };

    return _jsxs('div', { className: `admin-website-image admin-website-image--${aspect}`, children: [
        _jsxs('div', { className: 'admin-website-image__head', children: [
            _jsxs('div', { children: [
                _jsx('span', { children: title }),
                _jsx('small', { children: recommendation })
            ] }),
            _jsx('label', { className: 'admin-website-upload', children: [
                image ? 'SOSTITUISCI FOTO' : 'CARICA FOTO',
                _jsx('input', { type: 'file', accept: 'image/*', onChange: upload })
            ] })
        ] }),

        image
            ? _jsxs('div', { className: 'admin-website-image__preview', children: [
                _jsx('img', { src: image, alt: alt || '' }),
                _jsx('button', { type: 'button', onClick: () => onImage(''), children: 'RIMUOVI' })
            ] })
            : _jsx('div', { className: 'admin-website-image__empty', children: 'NESSUNA IMMAGINE SELEZIONATA' }),

        onAlt && _jsxs('label', { className: 'admin-website-alt', children: [
            'ALT TEXT',
            _jsx('input', {
                value: alt || '',
                onChange: (event) => onAlt(event.target.value),
                placeholder: 'Descrivi l’immagine per l’accessibilità'
            })
        ] })
    ] });
}

const sectionLabels = {
    macro: 'VETRINA CATEGORIE',
    footwear: 'BLOCCO CALZATURE',
    newShoes: 'NUOVE SCARPE',
    campaign: 'CAMPAGNA EDITORIALE'
};

export default function AdminWebsite() {
    const [content, setContent] = useState(() => adminService.getSiteContent());
    const [notice, setNotice] = useState('');
    const [macroGender, setMacroGender] = useState('women');

    const updateSectionState = (section, changes) => {
        setContent((current) => ({
            ...current,
            [section]: {
                ...current[section],
                ...changes
            }
        }));
    };

    const updateField = (section, key, value) => {
        updateSectionState(section, { [key]: value });
    };

    const saveSection = (section) => {
        const next = adminService.updateSiteContent(section, content[section]);
        setContent(next);
        setNotice(`${sectionLabels[section] || section.toUpperCase()} SALVATA. AGGIORNA IL SITO PUBBLICO PER VEDERE LA MODIFICA LOCALE.`);
    };

    const saveHero = () => {
        const next = adminService.updateSiteContent('hero', content.hero);
        setContent(next);
        setNotice('HERO SALVATO. AGGIORNA IL SITO PUBBLICO PER VEDERE LA MODIFICA LOCALE.');
    };

    const updateMacroCard = (gender, index, changes) => {
        setContent((current) => ({
            ...current,
            macro: {
                ...current.macro,
                [gender]: current.macro[gender].map((item, itemIndex) =>
                    itemIndex === index ? { ...item, ...changes } : item
                )
            }
        }));
    };

    const saveLayout = (layout) => {
        const next = adminService.updateSiteContent('layout', layout);
        setContent(next);
        setNotice('STRUTTURA HOMEPAGE AGGIORNATA.');
    };

    const toggleSection = (section) => {
        const layout = {
            ...content.layout,
            enabled: {
                ...content.layout.enabled,
                [section]: !content.layout.enabled[section]
            }
        };
        saveLayout(layout);
    };

    const moveSection = (section, direction) => {
        const order = [...content.layout.order];
        const index = order.indexOf(section);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= order.length) return;
        [order[index], order[target]] = [order[target], order[index]];
        saveLayout({ ...content.layout, order });
    };

    return _jsxs('div', { children: [
        _jsx(AdminPageHead, {
            eyebrow: 'CONTENUTI',
            title: 'SITO WEB',
            description: 'Gestisci immagini, testi, call to action e struttura della homepage pubblica.',
            action: _jsx(Link, {
                to: '/',
                target: '_blank',
                className: 'admin-button admin-button--ghost',
                children: 'VEDI SITO ↗'
            })
        }),

        notice && _jsx('p', { className: 'admin-page-notice', role: 'status', children: notice }),

        _jsxs('section', { className: 'admin-website-structure', children: [
            _jsxs('div', { className: 'admin-website-section-head', children: [
                _jsxs('div', { children: [
                    _jsx('span', { children: 'STRUTTURA HOMEPAGE' }),
                    _jsx('small', { children: 'L’Hero resta la prima sezione. Riordina o nascondi le sezioni successive.' })
                ] })
            ] }),
            _jsx('div', { className: 'admin-website-order', children: content.layout.order.map((section, index) => _jsxs('article', {
                children: [
                    _jsxs('div', { children: [
                        _jsx('strong', { children: sectionLabels[section] }),
                        _jsx('small', { children: content.layout.enabled[section] ? 'VISIBILE' : 'NASCOSTO' })
                    ] }),
                    _jsxs('div', { children: [
                        _jsx('button', {
                            type: 'button',
                            disabled: index === 0,
                            onClick: () => moveSection(section, -1),
                            'aria-label': `Move ${sectionLabels[section]} up`,
                            children: '↑'
                        }),
                        _jsx('button', {
                            type: 'button',
                            disabled: index === content.layout.order.length - 1,
                            onClick: () => moveSection(section, 1),
                            'aria-label': `Move ${sectionLabels[section]} down`,
                            children: '↓'
                        }),
                        _jsx('button', {
                            type: 'button',
                            className: content.layout.enabled[section] ? '' : 'is-hidden',
                            onClick: () => toggleSection(section),
                            children: content.layout.enabled[section] ? 'NASCONDI' : 'MOSTRA'
                        })
                    ] })
                ]
            }, section)) })
        ] }),

        _jsxs('section', { className: 'admin-website-block', children: [
            _jsxs('div', { className: 'admin-website-section-head', children: [
                _jsxs('div', { children: [
                    _jsx('span', { children: 'HERO' }),
                    _jsx('small', { children: 'Campagna principale homepage · prima sezione fissa' })
                ] }),
                _jsx('button', { className: 'admin-button admin-button--black', type: 'button', onClick: saveHero, children: 'SALVA HERO' })
            ] }),

            _jsx(WebsiteImageField, {
                image: content.hero.image,
                alt: content.hero.alt,
                onImage: (value) => updateField('hero', 'image', value),
                onAlt: (value) => updateField('hero', 'alt', value),
                title: 'IMMAGINE HERO',
                recommendation: 'CONSIGLIATO 2400×1500 PX · ORIZZONTALE · SOGGETTO AL CENTRO',
                maxWidth: 2400,
                aspect: 'hero',
                setNotice
            }),

            _jsxs('div', { className: 'admin-website-fields', children: [
                _jsxs('label', { children: ['SOVRATITOLO', _jsx('input', {
                    value: content.hero.eyebrow,
                    onChange: (event) => updateField('hero', 'eyebrow', event.target.value)
                })] }),
                _jsxs('label', { children: ['TITOLO', _jsx('input', {
                    value: content.hero.title,
                    onChange: (event) => updateField('hero', 'title', event.target.value)
                })] }),
                _jsxs('label', { children: ['CTA DONNA', _jsx('input', {
                    value: content.hero.womenLabel,
                    onChange: (event) => updateField('hero', 'womenLabel', event.target.value)
                })] }),
                _jsxs('label', { children: ['LINK DONNA', _jsx('input', {
                    value: content.hero.womenLink,
                    onChange: (event) => updateField('hero', 'womenLink', event.target.value)
                })] }),
                _jsxs('label', { children: ['CTA UOMO', _jsx('input', {
                    value: content.hero.menLabel,
                    onChange: (event) => updateField('hero', 'menLabel', event.target.value)
                })] }),
                _jsxs('label', { children: ['LINK UOMO', _jsx('input', {
                    value: content.hero.menLink,
                    onChange: (event) => updateField('hero', 'menLink', event.target.value)
                })] })
            ] })
        ] }),

        _jsxs('section', { className: 'admin-website-block', children: [
            _jsxs('div', { className: 'admin-website-section-head', children: [
                _jsxs('div', { children: [
                    _jsx('span', { children: 'VETRINA CATEGORIE' }),
                    _jsx('small', { children: 'Quattro card editoriali per ciascun tab Donna/Uomo' })
                ] }),
                _jsx('button', { className: 'admin-button admin-button--black', type: 'button', onClick: () => saveSection('macro'), children: 'SALVA VETRINA' })
            ] }),

            _jsxs('div', { className: 'admin-website-inline-fields', children: [
                _jsxs('label', { children: ['TAB DONNA', _jsx('input', {
                    value: content.macro.womenTab,
                    onChange: (event) => updateField('macro', 'womenTab', event.target.value)
                })] }),
                _jsxs('label', { children: ['TAB UOMO', _jsx('input', {
                    value: content.macro.menTab,
                    onChange: (event) => updateField('macro', 'menTab', event.target.value)
                })] })
            ] }),

            _jsxs('div', { className: 'admin-website-tabs', children: [
                _jsx('button', {
                    type: 'button',
                    className: macroGender === 'women' ? 'is-active' : '',
                    onClick: () => setMacroGender('women'),
                    children: content.macro.womenTab || 'DONNA'
                }),
                _jsx('button', {
                    type: 'button',
                    className: macroGender === 'men' ? 'is-active' : '',
                    onClick: () => setMacroGender('men'),
                    children: content.macro.menTab || 'UOMO'
                })
            ] }),

            _jsx('div', { className: 'admin-website-card-grid', children: content.macro[macroGender].map((item, index) => _jsxs('article', {
                children: [
                    _jsx(WebsiteImageField, {
                        image: item.image,
                        onImage: (value) => updateMacroCard(macroGender, index, { image: value }),
                        title: `CARD ${index + 1}`,
                        recommendation: 'CONSIGLIATO 1200×1500 PX · 4:5 VERTICALE',
                        maxWidth: 1600,
                        aspect: 'portrait',
                        setNotice
                    }),
                    _jsxs('label', { children: ['ETICHETTA', _jsx('input', {
                        value: item.label,
                        onChange: (event) => updateMacroCard(macroGender, index, { label: event.target.value })
                    })] }),
                    _jsxs('label', { children: ['LINK', _jsx('input', {
                        value: item.link,
                        onChange: (event) => updateMacroCard(macroGender, index, { link: event.target.value })
                    })] })
                ]
            }, `${macroGender}-${index}`)) })
        ] }),

        _jsxs('section', { className: 'admin-website-block', children: [
            _jsxs('div', { className: 'admin-website-section-head', children: [
                _jsxs('div', { children: [
                    _jsx('span', { children: 'BLOCCO CALZATURE' }),
                    _jsx('small', { children: 'Grande blocco editoriale cliccabile' })
                ] }),
                _jsx('button', { className: 'admin-button admin-button--black', type: 'button', onClick: () => saveSection('footwear'), children: 'SALVA SEZIONE' })
            ] }),

            _jsx(WebsiteImageField, {
                image: content.footwear.image,
                alt: content.footwear.alt,
                onImage: (value) => updateField('footwear', 'image', value),
                onAlt: (value) => updateField('footwear', 'alt', value),
                title: 'IMMAGINE PRINCIPALE',
                recommendation: 'CONSIGLIATO 2400×1350 PX · 16:9 ORIZZONTALE',
                maxWidth: 2400,
                aspect: 'wide',
                setNotice
            }),

            _jsxs('div', { className: 'admin-website-fields', children: [
                _jsxs('label', { children: ['SOVRATITOLO', _jsx('input', {
                    value: content.footwear.eyebrow,
                    onChange: (event) => updateField('footwear', 'eyebrow', event.target.value)
                })] }),
                _jsxs('label', { children: ['TITOLO', _jsx('input', {
                    value: content.footwear.title,
                    onChange: (event) => updateField('footwear', 'title', event.target.value)
                })] }),
                _jsxs('label', { children: ['CTA', _jsx('input', {
                    value: content.footwear.cta,
                    onChange: (event) => updateField('footwear', 'cta', event.target.value)
                })] }),
                _jsxs('label', { children: ['LINK', _jsx('input', {
                    value: content.footwear.link,
                    onChange: (event) => updateField('footwear', 'link', event.target.value)
                })] })
            ] })
        ] }),

        _jsxs('section', { className: 'admin-website-block', children: [
            _jsxs('div', { className: 'admin-website-section-head', children: [
                _jsxs('div', { children: [
                    _jsx('span', { children: 'NUOVE SCARPE' }),
                    _jsx('small', { children: 'Titolo griglia prodotti e link al sito' })
                ] }),
                _jsx('button', { className: 'admin-button admin-button--black', type: 'button', onClick: () => saveSection('newShoes'), children: 'SALVA SEZIONE' })
            ] }),

            _jsxs('div', { className: 'admin-website-fields admin-website-fields--compact', children: [
                _jsxs('label', { children: ['TITOLO', _jsx('input', {
                    value: content.newShoes.title,
                    onChange: (event) => updateField('newShoes', 'title', event.target.value)
                })] }),
                _jsxs('label', { children: ['ETICHETTA CONTEGGIO', _jsx('input', {
                    value: content.newShoes.countLabel,
                    onChange: (event) => updateField('newShoes', 'countLabel', event.target.value)
                })] }),
                _jsxs('label', { children: ['CTA', _jsx('input', {
                    value: content.newShoes.cta,
                    onChange: (event) => updateField('newShoes', 'cta', event.target.value)
                })] }),
                _jsxs('label', { children: ['LINK', _jsx('input', {
                    value: content.newShoes.link,
                    onChange: (event) => updateField('newShoes', 'link', event.target.value)
                })] }),
                _jsxs('label', { children: ['PRODOTTI MOSTRATI', _jsx('select', {
                    value: String(content.newShoes.productCount),
                    onChange: (event) => updateField('newShoes', 'productCount', Number(event.target.value)),
                    children: [2, 3, 4, 6, 8].map((count) => _jsx('option', { value: String(count), children: count }, count))
                })] })
            ] })
        ] }),

        _jsxs('section', { className: 'admin-website-block', children: [
            _jsxs('div', { className: 'admin-website-section-head', children: [
                _jsxs('div', { children: [
                    _jsx('span', { children: 'CAMPAGNA EDITORIALE' }),
                    _jsx('small', { children: 'Blocco campagna finale con immagine, testo e CTA' })
                ] }),
                _jsx('button', { className: 'admin-button admin-button--black', type: 'button', onClick: () => saveSection('campaign'), children: 'SALVA SEZIONE' })
            ] }),

            _jsx(WebsiteImageField, {
                image: content.campaign.image,
                alt: content.campaign.alt,
                onImage: (value) => updateField('campaign', 'image', value),
                onAlt: (value) => updateField('campaign', 'alt', value),
                title: 'IMMAGINE CAMPAGNA',
                recommendation: 'CONSIGLIATO 2400×1500 PX · ORIZZONTALE',
                maxWidth: 2400,
                aspect: 'hero',
                setNotice
            }),

            _jsxs('div', { className: 'admin-website-fields', children: [
                _jsxs('label', { children: ['SOVRATITOLO', _jsx('input', {
                    value: content.campaign.eyebrow,
                    onChange: (event) => updateField('campaign', 'eyebrow', event.target.value)
                })] }),
                _jsxs('label', { children: ['TITOLO', _jsx('input', {
                    value: content.campaign.title,
                    onChange: (event) => updateField('campaign', 'title', event.target.value)
                })] }),
                _jsxs('label', { className: 'admin-website-field--wide', children: ['TESTO', _jsx('textarea', {
                    value: content.campaign.body,
                    onChange: (event) => updateField('campaign', 'body', event.target.value),
                    rows: 4
                })] }),
                _jsxs('label', { children: ['CTA', _jsx('input', {
                    value: content.campaign.cta,
                    onChange: (event) => updateField('campaign', 'cta', event.target.value)
                })] }),
                _jsxs('label', { children: ['LINK', _jsx('input', {
                    value: content.campaign.link,
                    onChange: (event) => updateField('campaign', 'link', event.target.value)
                })] })
            ] })
        ] })
    ] });
}
