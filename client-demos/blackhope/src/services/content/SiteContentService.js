const KEY = 'blackhope:site-content:v2';

export const defaultSiteContent = {
    hero: {
        image: './images/home/hero.webp',
        alt: 'BLACKHOPE Collection 001 campaign',
        eyebrow: 'NEW COLLECTION',
        title: 'COLLECTION 001',
        womenLabel: 'SHOP WOMEN',
        womenLink: '/women',
        menLabel: 'SHOP MEN',
        menLink: '/men'
    },
    macro: {
        womenTab: 'Women',
        menTab: 'Men',
        women: [
            { label: 'WOMEN BAGS', image: './images/products-photo/women-black-tote.webp', link: '/women?category=Accessories&subcategory=Bags' },
            { label: 'WOMEN DRESSES', image: './images/products-photo/women-black-knit-dress.webp', link: '/women/clothing?subcategory=Dresses' },
            { label: 'WOMEN PUMPS', image: './images/products-photo/women-ivory-slingback.webp', link: '/women/footwear?subcategory=Pumps' },
            { label: 'WOMEN KNITWEAR', image: './images/products-photo/women-black-turtleneck.webp', link: '/women/clothing?subcategory=Knitwear' }
        ],
        men: [
            { label: 'MEN HOODIES', image: './images/products-photo/men-black-hoodie.webp', link: '/men/clothing?subcategory=Hoodies' },
            { label: 'MEN JACKETS', image: './images/products-photo/men-black-bomber.webp', link: '/men/clothing?subcategory=Jackets' },
            { label: 'MEN LOAFERS', image: './images/products-photo/men-ivory-loafers.webp', link: '/men/footwear?subcategory=Loafers' },
            { label: 'MEN KNITWEAR', image: './images/products-photo/men-black-turtleneck.webp', link: '/men/clothing?subcategory=Knitwear' }
        ]
    },
    footwear: {
        image: './images/home/footwear.webp',
        alt: 'BLACKHOPE footwear study',
        eyebrow: 'BLACKHOPE FOOTWEAR',
        title: 'FORM / STRUCTURE / MOVEMENT',
        cta: 'DISCOVER',
        link: '/footwear'
    },
    newShoes: {
        title: 'NEW SHOES',
        countLabel: 'SELECTED',
        cta: 'VIEW ALL',
        link: '/footwear',
        productCount: 4
    },
    campaign: {
        image: './images/home/campaign.webp',
        alt: 'BLACKHOPE monochrome campaign',
        eyebrow: 'BLACK FORM',
        title: 'COLLECTION 001',
        body: 'Monochrome silhouettes, tactile layers and quiet precision.',
        cta: 'VIEW COLLECTION',
        link: '/collections/black-form'
    },
    layout: {
        enabled: {
            macro: true,
            footwear: true,
            newShoes: true,
            campaign: true
        },
        order: ['macro', 'footwear', 'newShoes', 'campaign']
    }
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const mergeCards = (defaults, stored) => defaults.map((item, index) => ({
    ...item,
    ...(Array.isArray(stored) ? stored[index] || {} : {})
}));

const normalize = (stored = {}) => ({
    ...clone(defaultSiteContent),
    ...stored,
    hero: { ...defaultSiteContent.hero, ...(stored.hero || {}) },
    macro: {
        ...defaultSiteContent.macro,
        ...(stored.macro || {}),
        women: mergeCards(defaultSiteContent.macro.women, stored.macro?.women),
        men: mergeCards(defaultSiteContent.macro.men, stored.macro?.men)
    },
    footwear: { ...defaultSiteContent.footwear, ...(stored.footwear || {}) },
    newShoes: { ...defaultSiteContent.newShoes, ...(stored.newShoes || {}) },
    campaign: { ...defaultSiteContent.campaign, ...(stored.campaign || {}) },
    layout: {
        ...defaultSiteContent.layout,
        ...(stored.layout || {}),
        enabled: {
            ...defaultSiteContent.layout.enabled,
            ...(stored.layout?.enabled || {})
        },
        order: Array.isArray(stored.layout?.order) && stored.layout.order.length
            ? stored.layout.order.filter((item) => defaultSiteContent.layout.order.includes(item))
            : [...defaultSiteContent.layout.order]
    }
});

export class LocalSiteContentService {
    get() {
        try {
            const storedV2 = JSON.parse(localStorage.getItem(KEY) || 'null');
            if (storedV2) return normalize(storedV2);

            // Backward compatibility with the earlier alpha CMS.
            const legacy = JSON.parse(localStorage.getItem('blackhope:site-content:v1') || 'null');
            if (legacy) return normalize(legacy);

            return clone(defaultSiteContent);
        } catch {
            return clone(defaultSiteContent);
        }
    }

    save(next) {
        const normalized = normalize(next);
        localStorage.setItem(KEY, JSON.stringify(normalized));
        return normalized;
    }

    updateSection(section, changes) {
        const current = this.get();
        const next = {
            ...current,
            [section]: {
                ...current[section],
                ...changes
            }
        };
        return this.save(next);
    }

    reset() {
        localStorage.removeItem(KEY);
        localStorage.removeItem('blackhope:site-content:v1');
        return clone(defaultSiteContent);
    }
}

export const siteContentService = new LocalSiteContentService();
