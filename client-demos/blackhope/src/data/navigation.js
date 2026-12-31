export const navigation = [
    { label: 'NEW', href: '/new' },
    { label: 'MEN', href: '/men' },
    { label: 'WOMEN', href: '/women' },
    { label: 'FOOTWEAR', href: '/footwear' },
    { label: 'COLLECTIONS', href: '/collections' }
];
export const megaMenus = {
    MEN: [
        { title: 'DISCOVER', items: [['NEW ARRIVALS', '/new?gender=MEN'], ['VIEW ALL', '/men']] },
        { title: 'CLOTHING', items: [['SHIRTS', '/men/clothing?subcategory=Shirts'], ['HOODIES', '/men/clothing?subcategory=Hoodies'], ['KNITWEAR', '/men/clothing?subcategory=Knitwear'], ['TROUSERS', '/men/clothing?subcategory=Trousers'], ['BLAZERS', '/men/clothing?subcategory=Blazers'], ['JACKETS', '/men/clothing?subcategory=Jackets'], ['COATS', '/men/clothing?subcategory=Coats']] },
        { title: 'FOOTWEAR', items: [['SNEAKERS', '/men/footwear?subcategory=Sneakers'], ['BOOTS', '/men/footwear?subcategory=Boots'], ['LOAFERS', '/men/footwear?subcategory=Loafers']] },
        { title: 'ACCESSORIES', items: [['BAGS', '/men?category=Accessories&subcategory=Bags']] }
    ],
    WOMEN: [
        { title: 'DISCOVER', items: [['NEW ARRIVALS', '/new?gender=WOMEN'], ['VIEW ALL', '/women']] },
        { title: 'CLOTHING', items: [['BLOUSES', '/women/clothing?subcategory=Blouses'], ['KNITWEAR', '/women/clothing?subcategory=Knitwear'], ['TROUSERS', '/women/clothing?subcategory=Trousers'], ['DRESSES', '/women/clothing?subcategory=Dresses'], ['SKIRTS', '/women/clothing?subcategory=Skirts'], ['BLAZERS', '/women/clothing?subcategory=Blazers'], ['COATS', '/women/clothing?subcategory=Coats']] },
        { title: 'FOOTWEAR', items: [['SNEAKERS', '/women/footwear?subcategory=Sneakers'], ['BOOTS', '/women/footwear?subcategory=Boots'], ['PUMPS', '/women/footwear?subcategory=Pumps'], ['MULES', '/women/footwear?subcategory=Mules']] },
        { title: 'ACCESSORIES', items: [['BAGS', '/women?category=Accessories&subcategory=Bags']] }
    ],
    FOOTWEAR: [
        { title: 'DISCOVER', items: [['VIEW ALL', '/footwear'], ['NEW FOOTWEAR', '/new?category=Footwear']] },
        { title: 'MEN', items: [['SNEAKERS', '/men/footwear?subcategory=Sneakers'], ['BOOTS', '/men/footwear?subcategory=Boots'], ['LOAFERS', '/men/footwear?subcategory=Loafers']] },
        { title: 'WOMEN', items: [['SNEAKERS', '/women/footwear?subcategory=Sneakers'], ['BOOTS', '/women/footwear?subcategory=Boots'], ['PUMPS', '/women/footwear?subcategory=Pumps'], ['MULES', '/women/footwear?subcategory=Mules']] }
    ]
};
