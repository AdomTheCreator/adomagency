import { jsx as _jsx } from "react/jsx-runtime";
import { lazy, Suspense } from 'react';
import { createHashRouter, Navigate } from 'react-router-dom';
import { Layout } from '../components/Layout.js';

const Home = lazy(() => import('../pages/Home.js'));
const Catalog = lazy(() => import('../pages/Catalog.js'));
const Collections = lazy(() => import('../pages/Collections.js'));
const Collection = lazy(() => import('../pages/Collection.js'));
const Product = lazy(() => import('../pages/Product.js'));
const Search = lazy(() => import('../pages/Search.js'));
const Cart = lazy(() => import('../pages/Cart.js'));
const Checkout = lazy(() => import('../pages/Checkout.js'));
const Account = lazy(() => import('../pages/Account.js'));
const Wishlist = lazy(() => import('../pages/Wishlist.js'));
const About = lazy(() => import('../pages/About.js'));
const Contact = lazy(() => import('../pages/Contact.js'));
const Shipping = lazy(() => import('../pages/Shipping.js'));
const Returns = lazy(() => import('../pages/Returns.js'));
const SizeGuide = lazy(() => import('../pages/SizeGuide.js'));
const Legal = lazy(() => import('../pages/Legal.js'));
const NotFound = lazy(() => import('../pages/NotFound.js'));

const AdminLayout = lazy(() => import('../components/admin/AdminLayout.js'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard.js'));
const AdminOrders = lazy(() => import('../pages/admin/AdminOrders.js'));
const AdminReturns = lazy(() => import('../pages/admin/AdminReturns.js'));
const AdminProducts = lazy(() => import('../pages/admin/AdminProducts.js'));
const AdminCollections = lazy(() => import('../pages/admin/AdminCollections.js'));
const AdminCategories = lazy(() => import('../pages/admin/AdminCategories.js'));
const AdminCustomers = lazy(() => import('../pages/admin/AdminCustomers.js'));
const AdminWebsite = lazy(() => import('../pages/admin/AdminWebsite.js'));
const AdminNewsletter = lazy(() => import('../pages/admin/AdminNewsletter.js'));
const AdminAnalytics = lazy(() => import('../pages/admin/AdminAnalytics.js'));
const AdminRoles = lazy(() => import('../pages/admin/AdminRoles.js'));
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings.js'));

const S = ({ children }) => _jsx(Suspense, { fallback: _jsx("div", { className: "page-loading", role: "status", children: "BLACKHOPE" }), children });

export const router = createHashRouter([
    {
        path: '/admin',
        element: _jsx(S, { children: _jsx(AdminLayout, {}) }),
        children: [
            { index: true, element: _jsx(Navigate, { to: '/admin/dashboard', replace: true }) },
            { path: 'login', element: null },
            { path: 'dashboard', element: _jsx(S, { children: _jsx(AdminDashboard, {}) }) },
            { path: 'commerce/orders', element: _jsx(S, { children: _jsx(AdminOrders, {}) }) },
            { path: 'commerce/shipping', element: _jsx(Navigate, { to: '/admin/commerce/orders', replace: true }) },
            { path: 'commerce/returns', element: _jsx(S, { children: _jsx(AdminReturns, {}) }) },
            { path: 'catalog/products', element: _jsx(S, { children: _jsx(AdminProducts, {}) }) },
            { path: 'catalog/collections', element: _jsx(S, { children: _jsx(AdminCollections, {}) }) },
            { path: 'catalog/categories', element: _jsx(S, { children: _jsx(AdminCategories, {}) }) },
            { path: 'catalog/inventory', element: _jsx(Navigate, { to: '/admin/catalog/products', replace: true }) },
            { path: 'customers', element: _jsx(S, { children: _jsx(AdminCustomers, {}) }) },
            { path: 'content/website', element: _jsx(S, { children: _jsx(AdminWebsite, {}) }) },
            { path: 'content/media', element: _jsx(Navigate, { to: '/admin/content/website', replace: true }) },
            { path: 'content/newsletter', element: _jsx(S, { children: _jsx(AdminNewsletter, {}) }) },
            { path: 'support/contact', element: _jsx(Navigate, { to: '/admin/dashboard', replace: true }) },
            { path: 'analytics/overview', element: _jsx(S, { children: _jsx(AdminAnalytics, { mode: 'overview' }) }) },
            { path: 'analytics/traffic', element: _jsx(S, { children: _jsx(AdminAnalytics, { mode: 'traffic' }) }) },
            { path: 'analytics/products', element: _jsx(S, { children: _jsx(AdminAnalytics, { mode: 'products' }) }) },
            { path: 'analytics/sales', element: _jsx(S, { children: _jsx(AdminAnalytics, { mode: 'sales' }) }) },
            { path: 'system/roles', element: _jsx(S, { children: _jsx(AdminRoles, {}) }) },
            { path: 'system/settings', element: _jsx(S, { children: _jsx(AdminSettings, {}) }) }
        ]
    },
    {
        element: _jsx(Layout, {}),
        children: [
            { path: '/', element: _jsx(S, { children: _jsx(Home, {}) }) },
            { path: '/new', element: _jsx(S, { children: _jsx(Catalog, { mode: "new", title: "NEW ARRIVALS" }) }) },
            { path: '/men', element: _jsx(S, { children: _jsx(Catalog, { gender: "MEN", title: "MEN" }) }) },
            { path: '/women', element: _jsx(S, { children: _jsx(Catalog, { gender: "WOMEN", title: "WOMEN" }) }) },
            { path: '/footwear', element: _jsx(S, { children: _jsx(Catalog, { category: "Footwear", title: "FOOTWEAR" }) }) },
            { path: '/men/clothing', element: _jsx(S, { children: _jsx(Catalog, { gender: "MEN", category: "Clothing", title: "MEN / CLOTHING" }) }) },
            { path: '/men/footwear', element: _jsx(S, { children: _jsx(Catalog, { gender: "MEN", category: "Footwear", title: "MEN / FOOTWEAR" }) }) },
            { path: '/women/clothing', element: _jsx(S, { children: _jsx(Catalog, { gender: "WOMEN", category: "Clothing", title: "WOMEN / CLOTHING" }) }) },
            { path: '/women/footwear', element: _jsx(S, { children: _jsx(Catalog, { gender: "WOMEN", category: "Footwear", title: "WOMEN / FOOTWEAR" }) }) },
            { path: '/collections', element: _jsx(S, { children: _jsx(Collections, {}) }) },
            { path: '/collections/:slug', element: _jsx(S, { children: _jsx(Collection, {}) }) },
            { path: '/product/:slug', element: _jsx(S, { children: _jsx(Product, {}) }) },
            { path: '/search', element: _jsx(S, { children: _jsx(Search, {}) }) },
            { path: '/cart', element: _jsx(S, { children: _jsx(Cart, {}) }) },
            { path: '/checkout', element: _jsx(S, { children: _jsx(Checkout, {}) }) },
            { path: '/account', element: _jsx(S, { children: _jsx(Account, {}) }) },
            { path: '/wishlist', element: _jsx(S, { children: _jsx(Wishlist, {}) }) },
            { path: '/about', element: _jsx(S, { children: _jsx(About, {}) }) },
            { path: '/contact', element: _jsx(S, { children: _jsx(Contact, {}) }) },
            { path: '/shipping', element: _jsx(S, { children: _jsx(Shipping, {}) }) },
            { path: '/returns', element: _jsx(S, { children: _jsx(Returns, {}) }) },
            { path: '/size-guide', element: _jsx(S, { children: _jsx(SizeGuide, {}) }) },
            { path: '/privacy', element: _jsx(S, { children: _jsx(Legal, { type: "privacy" }) }) },
            { path: '/cookies', element: _jsx(S, { children: _jsx(Legal, { type: "cookies" }) }) },
            { path: '/terms', element: _jsx(S, { children: _jsx(Legal, { type: "terms" }) }) },
            { path: '/404', element: _jsx(S, { children: _jsx(NotFound, {}) }) },
            { path: '*', element: _jsx(Navigate, { to: "/404", replace: true }) }
        ]
    }
]);
