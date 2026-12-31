import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { products } from '../data/products.js';
import { useCart } from '../store/CartContext.js';
import { useRecent } from '../store/RecentContext.js';
import { useUI } from '../store/UIContext.js';
import { useWishlist } from '../store/WishlistContext.js';
import { formatPrice } from '../utils/currency.js';
import { ProductGrid } from '../components/ProductGrid.js';
import { Seo } from '../components/Seo.js';
import { OverlayPanel } from '../components/OverlayPanel.js';
import { ResponsiveImage } from '../components/ResponsiveImage.js';

const fallbackSwatches = {
    BLACK: '#111111',
    WHITE: '#F6F6F4',
    IVORY: '#ECE5D8',
    BEIGE: '#D7C8B3',
    CHOCOLATE: '#5A4336',
    CHARCOAL: '#4C4C4C'
};

const clothingGuide = {
    MEN: {
        chest: [88, 94, 100, 106, 112, 118],
        waist: [72, 78, 84, 90, 96, 102],
        hips: [90, 96, 102, 108, 114, 120]
    },
    WOMEN: {
        chest: [80, 84, 88, 92, 96, 100],
        waist: [62, 66, 70, 74, 78, 82],
        hips: [86, 90, 94, 98, 102, 106]
    }
};

export default function ProductPage() {
    const { slug } = useParams();
    const product = products.find((p) => p.slug === slug);
    const { add } = useCart();
    const { push } = useRecent();
    const { open } = useUI();
    const { has, toggle } = useWishlist();
    const [size, setSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [added, setAdded] = useState(false);
    const [drawer, setDrawer] = useState('');
    const [zoomImage, setZoomImage] = useState(null);
    const [units, setUnits] = useState('CM');
    const [galleryIndex, setGalleryIndex] = useState(0);
    const galleryRef = useRef(null);

    useEffect(() => { if (product) push(product.id); }, [product, push]);

    const related = useMemo(() => product ? products
        .filter((p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection))
        .slice(0, 4) : [], [product]);

    const colorOptions = product?.colorOptions?.length
        ? product.colorOptions
        : product
            ? [{ name: product.color, swatch: fallbackSwatches[product.color] || '#d8d8d8', images: product.images, availableSizes: product.availableSizes }]
            : [];
    const selectedVariant = colorOptions.find((option) => option.name === selectedColor) || colorOptions[0];
    const galleryImages = selectedVariant?.images?.length ? selectedVariant.images : product?.images || [];
    const availableSizes = selectedVariant?.availableSizes?.length ? selectedVariant.availableSizes : product?.availableSizes || [];

    useEffect(() => {
        setSize('');
        setSelectedColor(colorOptions[0]?.name || product?.color || '');
        setAdded(false);
        setDrawer('');
        setGalleryIndex(0);
    }, [slug]);

    useEffect(() => {
        setAdded(false);
        setGalleryIndex(0);
        if (galleryRef.current) galleryRef.current.scrollLeft = 0;
        if (size && !availableSizes.includes(size)) setSize('');
    }, [selectedColor]);

    if (!product) return _jsx(Navigate, { to: "/404", replace: true });
    const saved = has(product.id);

    const addToBag = () => {
        if (!size || !availableSizes.includes(size)) return;
        add(product.id, size, 1, selectedVariant.name, galleryImages[0]);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1300);
        open('cart');
    };

    const selectSize = (value) => {
        if (!availableSizes.includes(value)) return;
        setSize(value);
        setDrawer('');
    };

    const handleGalleryScroll = () => {
        const node = galleryRef.current;
        if (!node || !node.clientWidth) return;
        const next = Math.max(0, Math.min(galleryImages.length - 1, Math.round(node.scrollLeft / node.clientWidth)));
        setGalleryIndex(next);
    };

    const isFootwear = product.category === 'Footwear';
    const guide = clothingGuide[product.gender] || clothingGuide.MEN;
    const sizeGuideValues = product.sizes.map((label, index) => ({
        label,
        chest: guide.chest[index] || guide.chest[guide.chest.length - 1],
        waist: guide.waist[index] || guide.waist[guide.waist.length - 1],
        hips: guide.hips[index] || guide.hips[guide.hips.length - 1]
    }));
    const convert = (value) => units === 'CM' ? `${value} cm` : `${(value / 2.54).toFixed(1)} in`;

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        sku: product.sku,
        image: galleryImages.map((i) => new URL(i, window.location.origin).toString()),
        description: product.description,
        brand: { '@type': 'Brand', name: 'BLACKHOPE' },
        offers: {
            '@type': 'Offer',
            priceCurrency: 'EUR',
            price: product.price,
            availability: product.availability === 'IN_STOCK' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            url: window.location.href
        }
    };

    const SizeDrawer = () => _jsxs(_Fragment, { children: [
        _jsxs("div", { className: "pdp-drawer__head", children: [
            _jsx("h2", { children: "SELECT SIZE" }),
            _jsx("button", { className: "close-button", onClick: () => setDrawer(''), children: "CLOSE" })
        ] }),
        _jsxs("div", { className: "pdp-size-drawer__top", children: [
            _jsx("span", { children: isFootwear ? "EU SIZING" : "BLACKHOPE SIZING" }),
            _jsx("button", { className: "text-link", onClick: () => setDrawer('guide'), children: "SIZE GUIDE" })
        ] }),
        _jsx("div", { className: "pdp-size-list", children: product.sizes.map((value) => {
            const available = availableSizes.includes(value);
            return _jsxs("button", {
                disabled: !available,
                className: size === value ? 'is-selected' : '',
                onClick: () => selectSize(value),
                children: [_jsx("span", { children: value }), _jsx("small", { children: !available ? 'UNAVAILABLE' : size === value ? 'SELECTED' : '' })]
            }, value);
        }) }),
        _jsx("p", { className: "pdp-drawer__note", children: product.fit })
    ] });

    const GuideDrawer = () => _jsxs(_Fragment, { children: [
        _jsxs("div", { className: "pdp-drawer__head", children: [
            _jsx("h2", { children: "SIZE GUIDE" }),
            _jsx("button", { className: "close-button", onClick: () => setDrawer(''), children: "CLOSE" })
        ] }),
        _jsxs("div", { className: "pdp-guide__toolbar", children: [
            _jsxs("label", { children: [
                _jsx("span", { children: "CONVERSION" }),
                _jsxs("select", { defaultValue: "IT", children: [
                    _jsx("option", { value: "IT", children: "ITALY / EU" }),
                    _jsx("option", { value: "UK", children: "UNITED KINGDOM" }),
                    _jsx("option", { value: "US", children: "UNITED STATES" })
                ] })
            ] }),
            !isFootwear && _jsxs("div", { className: "pdp-guide__units", children: [
                _jsx("button", { className: units === 'CM' ? 'is-active' : '', onClick: () => setUnits('CM'), children: "CM" }),
                _jsx("button", { className: units === 'IN' ? 'is-active' : '', onClick: () => setUnits('IN'), children: "IN" })
            ] })
        ] }),
        isFootwear
            ? _jsxs("div", { className: "pdp-guide__footwear", children: [
                _jsx("h3", { children: "FOOTWEAR" }),
                _jsx("div", { className: "pdp-guide-table-wrap", children: _jsxs("table", { className: "pdp-guide-table", children: [
                    _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "EU" }), ...product.sizes.map((v) => _jsx("th", { children: v }, v))] }) }),
                    _jsx("tbody", { children: _jsxs("tr", { children: [_jsx("th", { children: "FOOT LENGTH" }), ...product.sizes.map((v, i) => _jsx("td", { children: `${(22.7 + i * 0.65).toFixed(1)} cm` }, v))] }) })
                ] }) })
            ] })
            : _jsxs("div", { className: "pdp-guide__clothing", children: [
                _jsx("h3", { children: "CLOTHING" }),
                _jsx("p", { children: "Measurements refer to body circumference." }),
                _jsx("div", { className: "pdp-guide-table-wrap", children: _jsxs("table", { className: "pdp-guide-table", children: [
                    _jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "SIZE" }), ...sizeGuideValues.map((v) => _jsx("th", { children: v.label }, v.label))] }) }),
                    _jsxs("tbody", { children: [
                        _jsxs("tr", { children: [_jsx("th", { children: "CHEST" }), ...sizeGuideValues.map((v) => _jsx("td", { children: convert(v.chest) }, v.label))] }),
                        _jsxs("tr", { children: [_jsx("th", { children: "WAIST" }), ...sizeGuideValues.map((v) => _jsx("td", { children: convert(v.waist) }, v.label))] }),
                        _jsxs("tr", { children: [_jsx("th", { children: "HIPS" }), ...sizeGuideValues.map((v) => _jsx("td", { children: convert(v.hips) }, v.label))] })
                    ] })
                ] }) })
            ] }),
        _jsxs("div", { className: "pdp-measure-guide", children: [
            _jsx("h3", { children: "HOW TO MEASURE" }),
            _jsxs("ol", { children: [
                _jsxs("li", { children: [_jsx("span", { className: "font-medium", children: "CHEST" }), " — Measure around the fullest part of the chest, keeping the tape horizontal."] }),
                _jsxs("li", { children: [_jsx("span", { className: "font-medium", children: "WAIST" }), " — Measure around the natural waist without tightening the tape."] }),
                _jsxs("li", { children: [_jsx("span", { className: "font-medium", children: "HIPS" }), " — Measure around the fullest part of the hips with feet together."] })
            ] })
        ] })
    ] });

    const DetailsDrawer = () => _jsxs(_Fragment, { children: [
        _jsxs("div", { className: "pdp-drawer__head", children: [
            _jsx("h2", { children: "PRODUCT DETAILS" }),
            _jsx("button", { className: "close-button", onClick: () => setDrawer(''), children: "CLOSE" })
        ] }),
        _jsxs("div", { className: "pdp-drawer__content", children: [
            _jsx("p", { className: "pdp-drawer__lead", children: product.description }),
            _jsxs("ul", { children: [
                _jsxs("li", { children: ["ARTICLE CODE: ", product.sku] }),
                ...product.details.map((detail) => _jsx("li", { children: detail }, detail))
            ] }),
            _jsxs("details", { children: [
                _jsx("summary", { children: "COMPOSITION & CARE" }),
                _jsx("p", { children: product.composition }),
                _jsx("p", { children: "To preserve the quality of the garment, follow the care label instructions and use specialist cleaning when required." })
            ] }),
            _jsxs("details", { children: [
                _jsx("summary", { children: "CLIENT SERVICES" }),
                _jsx("p", { children: "For product, sizing or order assistance, contact BLACKHOPE Client Services." })
            ] })
        ] })
    ] });

    const ShippingDrawer = () => _jsxs(_Fragment, { children: [
        _jsxs("div", { className: "pdp-drawer__head", children: [
            _jsx("h2", { children: "SHIPPING & RETURNS" }),
            _jsx("button", { className: "close-button", onClick: () => setDrawer(''), children: "CLOSE" })
        ] }),
        _jsxs("div", { className: "pdp-drawer__content pdp-shipping", children: [
            _jsx("h3", { children: "COMPLIMENTARY DELIVERY" }),
            _jsx("p", { children: "Standard delivery is complimentary where available. Estimated delivery times are shown during checkout." }),
            _jsx("h3", { children: "RETURNS" }),
            _jsx("p", { children: "Eligible items may be returned in accordance with the BLACKHOPE return policy. Items must be unworn and returned with all original packaging." }),
            _jsx("h3", { children: "PACKAGING" }),
            _jsx("p", { children: "Orders are presented in minimal BLACKHOPE packaging designed to protect the product while reducing unnecessary material." }),
            _jsx("div", { className: "pdp-packaging", children: _jsx("span", { children: "BLACKHOPE / OBJECT PACKAGING" }) })
        ] })
    ] });

    return _jsxs(_Fragment, { children: [
        _jsx(Seo, { title: product.name, description: product.description, path: `/product/${product.slug}`, image: galleryImages[0], jsonLd }),
        _jsxs("div", { className: "product-page product-page--master", children: [
            _jsxs("div", { className: "product-gallery-mobile-wrap", children: [
                _jsx("div", { ref: galleryRef, onScroll: handleGalleryScroll, className: "product-scroll-gallery", children: galleryImages.map((image, index) => _jsx("button", {
                    className: "product-scroll-gallery__item",
                    onClick: () => setZoomImage(image),
                    "aria-label": `Open ${product.name} image ${index + 1}`,
                    children: _jsx(ResponsiveImage, { src: image, sizes: "(max-width: 860px) 100vw, 50vw", alt: `${product.name} ${selectedVariant.name} view ${index + 1}`, width: "1200", height: "1500", loading: index < 2 ? 'eager' : 'lazy' })
                }, `${image}-${index}`)) }),
                galleryImages.length > 1 && _jsxs("div", { className: "product-mobile-gallery-status", "aria-live": "polite", children: [
                    _jsx("span", { children: galleryIndex + 1 }),
                    _jsx("span", { children: "/" }),
                    _jsx("span", { children: galleryImages.length })
                ] })
            ] }),
            _jsx("aside", { className: "product-master-info", children: _jsxs("div", { className: "product-master-info__inner", children: [
                _jsxs("div", { className: "product-master-info__title", children: [
                    _jsxs("div", { className: "product-master-info__colorline", children: [_jsx("span", { children: "COLOR" }), _jsx("span", { className: "font-medium", children: selectedVariant.name })] }),
                    _jsx("h1", { children: product.name }),
                    _jsx("p", { children: formatPrice(product.price) })
                ] }),
                _jsx("button", { className: `wishlist-button product-master-wishlist${saved ? ' is-active' : ''}`, onClick: () => toggle(product.id), "aria-label": saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`, "aria-pressed": saved, children: _jsx("img", { src: "./icons/heart.svg", alt: "", width: "16", height: "16" }) }),
                colorOptions.length > 1 && _jsx("div", { className: "product-master-color", children: _jsx("div", { className: "product-master-color__options", children: colorOptions.map((option) => _jsx("button", {
                    className: selectedVariant.name === option.name ? 'is-active' : '',
                    onClick: () => setSelectedColor(option.name),
                    "aria-label": `Select ${option.name}`,
                    "aria-pressed": selectedVariant.name === option.name,
                    children: _jsx("span", { style: { background: option.swatch || fallbackSwatches[option.name] || '#d8d8d8' } })
                }, option.name)) }) }),
                _jsxs("div", { className: "product-master-size", children: [
                    _jsx("button", { className: "product-master-size__select", onClick: () => setDrawer('size'), children: _jsxs(_Fragment, { children: [_jsx("span", { children: size ? `SIZE ${size}` : "SELECT SIZE" }), _jsx("span", { children: "+" })] }) }),
                    _jsx("button", { className: "product-master-size__guide", onClick: () => setDrawer('guide'), children: "SIZE GUIDE" })
                ] }),
                _jsx("button", { className: "button button--black product-master-add", disabled: product.availability === 'SOLD_OUT' || !size, onClick: addToBag, children: product.availability === 'SOLD_OUT' ? 'SOLD OUT' : added ? 'ADDED' : size ? 'ADD TO BAG' : 'SELECT SIZE' }),
                _jsxs("div", { className: "product-master-links", children: [
                    _jsx("button", { onClick: () => setDrawer('details'), children: _jsxs(_Fragment, { children: [_jsx("span", { children: "PRODUCT DETAILS" }), _jsx("span", { children: "+" })] }) }),
                    _jsx("button", { onClick: () => setDrawer('shipping'), children: _jsxs(_Fragment, { children: [_jsx("span", { children: "SHIPPING & RETURNS" }), _jsx("span", { children: "+" })] }) })
                ] })
            ] }) })
        ] }),
        _jsxs("div", { className: "product-mobile-buybar", children: [
            _jsxs("div", { children: [
                _jsx("span", { children: size ? `${selectedVariant.name} / ${size}` : product.name }),
                _jsx("strong", { children: formatPrice(product.price) })
            ] }),
            _jsx("button", {
                className: "button button--black",
                disabled: product.availability === 'SOLD_OUT',
                onClick: () => size ? addToBag() : setDrawer('size'),
                children: product.availability === 'SOLD_OUT' ? 'SOLD OUT' : added ? 'ADDED' : size ? 'ADD TO BAG' : 'SELECT SIZE'
            })
        ] }),
        _jsxs("section", { className: "related related--pdp", children: [
            _jsx("h2", { children: "YOU MAY ALSO LIKE" }),
            _jsx(ProductGrid, { products: related })
        ] }),
        _jsx(OverlayPanel, { open: Boolean(drawer), onClose: () => setDrawer(''), side: "right", label: "Product options", className: "pdp-drawer", children: drawer === 'size' ? _jsx(SizeDrawer, {}) : drawer === 'guide' ? _jsx(GuideDrawer, {}) : drawer === 'shipping' ? _jsx(ShippingDrawer, {}) : _jsx(DetailsDrawer, {}) }),
        _jsx(OverlayPanel, { open: Boolean(zoomImage), onClose: () => setZoomImage(null), side: "full", label: "Product image zoom", className: "zoom-panel", children: _jsxs(_Fragment, { children: [
            _jsxs("div", { className: "zoom-panel__head", children: [_jsx("span", { children: product.name }), _jsx("button", { className: "close-button", onClick: () => setZoomImage(null), children: "CLOSE" })] }),
            zoomImage && _jsx(ResponsiveImage, { src: zoomImage, sizes: "100vw", alt: `${product.name} enlarged`, width: "1200", height: "1500" })
        ] }) })
    ] });
}
