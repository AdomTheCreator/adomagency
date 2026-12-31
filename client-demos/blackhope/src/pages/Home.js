import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../data/products.js';
import { ProductGrid } from '../components/ProductGrid.js';
import { Seo } from '../components/Seo.js';
import { ResponsiveImage } from '../components/ResponsiveImage.js';
import { siteContentService } from '../services/content/SiteContentService.js';

export default function Home() {
    const [collectionGender, setCollectionGender] = useState('WOMEN');
    const [siteContent] = useState(() => siteContentService.get());

    const requestedCount = Math.max(1, Math.min(8, Number(siteContent.newShoes.productCount || 4)));
    const featured = products.filter((product) => product.category === 'Footwear').slice(0, requestedCount);

    const renderMacro = () => _jsxs("section", { className: "collection-macro", children: [
        _jsxs("div", { className: "collection-macro__tabs", role: "tablist", "aria-label": "Collection categories", children: [
            _jsx("button", {
                type: "button",
                role: "tab",
                "aria-selected": collectionGender === 'WOMEN',
                className: `collection-macro__tab${collectionGender === 'WOMEN' ? ' is-active' : ''}`,
                onClick: () => setCollectionGender('WOMEN'),
                children: siteContent.macro.womenTab
            }),
            _jsx("button", {
                type: "button",
                role: "tab",
                "aria-selected": collectionGender === 'MEN',
                className: `collection-macro__tab${collectionGender === 'MEN' ? ' is-active' : ''}`,
                onClick: () => setCollectionGender('MEN'),
                children: siteContent.macro.menTab
            })
        ] }),
        _jsx("div", { className: "collection-macro__slots", children: siteContent.macro.women.map((womenItem, index) => {
            const menItem = siteContent.macro.men[index] || siteContent.macro.men[0];
            return _jsxs("div", {
                className: `collection-macro__slot${collectionGender === 'MEN' ? ' is-men' : ''}`,
                children: [
                    _jsxs(Link, {
                        to: womenItem.link || '/women',
                        className: "collection-macro__layer collection-macro__layer--women",
                        tabIndex: collectionGender === 'WOMEN' ? 0 : -1,
                        "aria-hidden": collectionGender !== 'WOMEN',
                        children: [
                            _jsx("div", { className: "collection-macro__image", children: _jsx(ResponsiveImage, {
                                src: womenItem.image,
                                sizes: '(max-width: 767px) 50vw, (max-width: 1100px) 50vw, 25vw',
                                alt: womenItem.label,
                                width: "900",
                                height: "1200",
                                loading: "lazy"
                            }) }),
                            _jsx("div", { className: "collection-macro__caption", children: _jsx("span", { children: womenItem.label }) })
                        ]
                    }),
                    menItem && _jsxs(Link, {
                        to: menItem.link || '/men',
                        className: "collection-macro__layer collection-macro__layer--men",
                        tabIndex: collectionGender === 'MEN' ? 0 : -1,
                        "aria-hidden": collectionGender !== 'MEN',
                        children: [
                            _jsx("div", { className: "collection-macro__image", children: _jsx(ResponsiveImage, {
                                src: menItem.image,
                                sizes: '(max-width: 767px) 50vw, (max-width: 1100px) 50vw, 25vw',
                                alt: menItem.label,
                                width: "900",
                                height: "1200",
                                loading: "lazy"
                            }) }),
                            _jsx("div", { className: "collection-macro__caption", children: _jsx("span", { children: menItem.label }) })
                        ]
                    })
                ]
            }, `macro-slot-${index}`);
        }) })
    ] });

    const renderFootwear = () => _jsx("section", { className: "footwear-feature", children:
        _jsxs(Link, {
            to: siteContent.footwear.link,
            className: "immersive-link-block immersive-link-block--footwear",
            children: [
                _jsx(ResponsiveImage, {
                    src: siteContent.footwear.image,
                    sizes: '100vw',
                    alt: siteContent.footwear.alt || siteContent.footwear.title,
                    width: "1920",
                    height: "1100",
                    loading: "lazy"
                }),
                _jsxs("div", { className: "immersive-link-block__copy", children: [
                    _jsx("p", { className: "immersive-link-block__eyebrow", children: siteContent.footwear.eyebrow }),
                    _jsx("h2", { className: "immersive-link-block__title", children: siteContent.footwear.title }),
                    _jsx("span", { className: "immersive-link-block__cta", children: siteContent.footwear.cta })
                ] })
            ]
        })
    });

    const renderNewShoes = () => _jsxs("section", { className: "home-products", children: [
        _jsxs("div", { className: "section-head", children: [
            _jsxs("div", { children: [
                _jsx("span", { children: siteContent.newShoes.title }),
                _jsxs("span", { children: [featured.length, " ", siteContent.newShoes.countLabel] })
            ] }),
            _jsx(Link, { to: siteContent.newShoes.link, className: "text-link", children: siteContent.newShoes.cta })
        ] }),
        _jsx(ProductGrid, { products: featured })
    ] });

    const renderCampaign = () => _jsx("section", { className: "campaign-block", children:
        _jsxs(Link, {
            to: siteContent.campaign.link,
            className: "immersive-link-block immersive-link-block--campaign",
            children: [
                _jsx(ResponsiveImage, {
                    src: siteContent.campaign.image,
                    sizes: '100vw',
                    alt: siteContent.campaign.alt || siteContent.campaign.title,
                    width: "1920",
                    height: "1200",
                    loading: "lazy"
                }),
                _jsxs("div", { className: "immersive-link-block__copy", children: [
                    _jsx("p", { className: "immersive-link-block__eyebrow", children: siteContent.campaign.eyebrow }),
                    _jsx("h2", { className: "immersive-link-block__title", children: siteContent.campaign.title }),
                    siteContent.campaign.body && _jsx("p", { className: "immersive-link-block__body", children: siteContent.campaign.body }),
                    _jsx("span", { className: "immersive-link-block__cta", children: siteContent.campaign.cta })
                ] })
            ]
        })
    });

    const renderers = {
        macro: renderMacro,
        footwear: renderFootwear,
        newShoes: renderNewShoes,
        campaign: renderCampaign
    };

    const orderedSections = siteContent.layout.order
        .filter((section) => siteContent.layout.enabled[section] !== false)
        .map((section) => renderers[section]?.())
        .filter(Boolean);

    return _jsxs(_Fragment, { children: [
        _jsx(Seo, {
            description: "BLACKHOPE — contemporary clothing and footwear shaped by proportion, restraint and movement.",
            path: "/",
            jsonLd: {
                '@context': 'https://schema.org',
                '@type': 'Organization',
                name: 'BLACKHOPE',
                url: window.location.origin
            }
        }),

        _jsxs("section", { className: "home-hero home-hero--editorial", children: [
            _jsx("div", { className: "home-hero__media", children: _jsx(ResponsiveImage, {
                src: siteContent.hero.image,
                sizes: '100vw',
                alt: siteContent.hero.alt || siteContent.hero.title,
                width: "1920",
                height: "1200",
                fetchPriority: "high"
            }) }),
            _jsxs("div", { className: "home-hero__content home-hero__content--overlay", children: [
                _jsx("p", { className: "home-hero__eyebrow", children: siteContent.hero.eyebrow }),
                _jsx("h1", { children: siteContent.hero.title }),
                _jsxs("div", { className: "home-hero__actions", children: [
                    _jsx(Link, { to: siteContent.hero.womenLink, children: siteContent.hero.womenLabel }),
                    _jsx(Link, { to: siteContent.hero.menLink, children: siteContent.hero.menLabel })
                ] })
            ] })
        ] }),

        ...orderedSections
    ] });
}
