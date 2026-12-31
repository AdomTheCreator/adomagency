import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo.js';
import { ProductGrid } from '../components/ProductGrid.js';
import { OverlayPanel } from '../components/OverlayPanel.js';
import { DEMO_ACCOUNT } from '../services/auth/AuthService.js';
import { customerService } from '../services/customers/CustomerService.js';
import { orderService } from '../services/orders/OrderService.js';
import { products } from '../data/products.js';
import { formatPrice } from '../utils/currency.js';
import { ResponsiveImage } from '../components/ResponsiveImage.js';
import { useAuth } from '../store/AuthContext.js';
import { useWishlist } from '../store/WishlistContext.js';

const formatDate = (value) => new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
}).format(new Date(value));

export default function Account() {
    const {
        user,
        signIn,
        createAccount,
        updateProfile,
        signOut,
        requestPasswordReset
    } = useAuth();

    const { items: wishlistItems } = useWishlist();
    const [mode, setMode] = useState('SIGN IN');
    const [notice, setNotice] = useState('');
    const [drawer, setDrawer] = useState('');
    const [address, setAddress] = useState(null);
    const [orders, setOrders] = useState([]);
    const [accountNotice, setAccountNotice] = useState('');

    useEffect(() => {
        let active = true;
        if (!user?.id) {
            setAddress(null);
            setOrders([]);
            return () => { active = false; };
        }
        Promise.all([
            customerService.getDefaultAddress(user.id),
            orderService.listForCustomer(user.id)
        ]).then(([nextAddress, nextOrders]) => {
            if (!active) return;
            setAddress(nextAddress);
            setOrders(nextOrders);
        });
        return () => { active = false; };
    }, [user?.id]);

    const latestOrder = orders[0] || null;

    const resolvedOrderItems = useMemo(() => {
        if (!latestOrder) return [];
        return latestOrder.items.map((line) => ({
            ...line,
            product: products.find((product) => product.id === line.productId)
        })).filter((line) => line.product);
    }, [latestOrder]);

    const submit = async (event) => {
        event.preventDefault();
        setNotice('');
        const form = new FormData(event.currentTarget);
        try {
            if (mode === 'SIGN IN') {
                await signIn(String(form.get('email')), String(form.get('password')));
                setNotice('SIGNED IN.');
            }
            if (mode === 'CREATE ACCOUNT') {
                await createAccount(String(form.get('email')), String(form.get('password')), {
                    firstName: String(form.get('firstName') || ''),
                    lastName: String(form.get('lastName') || '')
                });
                setNotice('ACCOUNT CREATED.');
            }
            if (mode === 'FORGOT PASSWORD') {
                await requestPasswordReset(String(form.get('email')));
                setNotice('PASSWORD RESET REQUEST SAVED FOR THIS LOCAL PREVIEW.');
            }
        } catch (error) {
            setNotice(
                error?.message === 'INVALID_CREDENTIALS' ? 'CHECK EMAIL AND PASSWORD.' :
                error?.message === 'ACCOUNT_EXISTS' ? 'THIS EMAIL ALREADY HAS AN ACCOUNT.' :
                'ACCOUNT ACCESS IS CURRENTLY UNAVAILABLE.'
            );
        }
    };

    const saveProfile = async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        await updateProfile({
            firstName: form.get('firstName'),
            lastName: form.get('lastName'),
            country: form.get('country'),
            phone: form.get('phone')
        });
        setAccountNotice('PROFILE UPDATED.');
        setDrawer('');
    };

    const saveAddress = async (event) => {
        event.preventDefault();
        if (!user?.id) return;
        const form = new FormData(event.currentTarget);
        const next = await customerService.saveDefaultAddress(user.id, {
            id: address?.id,
            firstName: form.get('firstName'),
            lastName: form.get('lastName'),
            address1: form.get('address1'),
            address2: form.get('address2'),
            city: form.get('city'),
            postalCode: form.get('postalCode'),
            country: form.get('country'),
            phone: form.get('phone')
        });
        setAddress(next);
        setAccountNotice('ADDRESS SAVED.');
        setDrawer('');
    };

    const removeAddress = async () => {
        if (!user?.id) return;
        await customerService.removeDefaultAddress(user.id);
        setAddress(null);
        setAccountNotice('ADDRESS REMOVED.');
        setDrawer('');
    };

    if (user) {
        return _jsxs(_Fragment, { children: [
            _jsx(Seo, {
                title: "Account",
                description: "BLACKHOPE customer account.",
                path: "/account"
            }),
            _jsxs("section", { className: "account-dashboard", children: [
                _jsxs("header", { className: "account-dashboard__head", children: [
                    _jsxs("div", { children: [
                        _jsx("p", { className: "eyebrow", children: "MY ACCOUNT" }),
                        _jsxs("h1", { children: ["WELCOME, ", user.firstName.toUpperCase()] }),
                        _jsx("p", { children: user.email })
                    ] }),
                    _jsx("button", { className: "text-link", onClick: signOut, children: "SIGN OUT" })
                ] }),

                accountNotice && _jsx("p", {
                    className: "account-dashboard__notice",
                    role: "status",
                    children: accountNotice
                }),

                _jsxs("div", { className: "account-dashboard__grid", children: [
                    _jsxs("section", { className: "account-card", children: [
                        _jsx("span", { children: "PROFILE" }),
                        _jsxs("div", { children: [
                            _jsxs("p", { children: [user.firstName, " ", user.lastName] }),
                            _jsx("p", { children: user.email }),
                            _jsx("p", { children: user.country }),
                            user.phone && _jsx("p", { children: user.phone })
                        ] }),
                        _jsx("button", {
                            className: "text-link",
                            onClick: () => setDrawer('profile'),
                            children: "EDIT PROFILE"
                        })
                    ] }),

                    _jsxs("section", { className: "account-card", children: [
                        _jsx("span", { children: "DEFAULT ADDRESS" }),
                        address ? _jsxs("div", { className: "account-address-preview", children: [
                            _jsxs("p", { children: [address.firstName, " ", address.lastName] }),
                            _jsx("p", { children: address.address1 }),
                            address.address2 && _jsx("p", { children: address.address2 }),
                            _jsxs("p", { children: [address.postalCode, " ", address.city] }),
                            _jsx("p", { children: address.country })
                        ] }) : _jsx("div", {
                            children: _jsx("p", { children: "No saved address yet." })
                        }),
                        _jsx("button", {
                            className: "text-link",
                            onClick: () => setDrawer('address'),
                            children: address ? "EDIT ADDRESS" : "ADD ADDRESS"
                        })
                    ] }),

                    _jsxs("section", { className: "account-card", children: [
                        _jsx("span", { children: "ORDER HISTORY" }),
                        latestOrder ? _jsxs("div", { className: "account-order-preview", children: [
                            _jsx("p", { children: latestOrder.id }),
                            _jsxs("p", { children: [
                                latestOrder.items.reduce((sum, item) => sum + item.quantity, 0),
                                " ITEMS · ",
                                latestOrder.status
                            ] }),
                            _jsx("p", { children: formatPrice(latestOrder.total) })
                        ] }) : _jsx("div", {
                            children: _jsx("p", { children: "No orders yet." })
                        }),
                        latestOrder && _jsx("button", {
                            className: "text-link",
                            onClick: () => setDrawer('order'),
                            children: "VIEW ORDER"
                        })
                    ] })
                ] }),

                _jsxs("section", { className: "account-wishlist", children: [
                    _jsxs("div", { className: "account-section-head", children: [
                        _jsxs("div", { children: [
                            _jsx("span", { children: "SAVED ITEMS" }),
                            _jsxs("small", { children: [
                                wishlistItems.length,
                                wishlistItems.length === 1 ? ' ITEM' : ' ITEMS'
                            ] })
                        ] }),
                        _jsx(Link, { to: "/wishlist", className: "text-link", children: "VIEW WISHLIST" })
                    ] }),
                    wishlistItems.length
                        ? _jsx(ProductGrid, { products: wishlistItems.slice(0, 4) })
                        : _jsx("p", {
                            className: "account-wishlist__empty",
                            children: "Your saved pieces will appear here."
                        })
                ] })
            ] }),

            _jsx(OverlayPanel, {
                open: drawer === 'profile',
                onClose: () => setDrawer(''),
                side: "right",
                label: "Edit profile",
                className: "account-drawer",
                children: _jsxs("div", { className: "account-drawer__shell", children: [
                    _jsxs("div", { className: "account-drawer__head", children: [
                        _jsx("span", { children: "EDIT PROFILE" }),
                        _jsx("button", {
                            className: "close-button",
                            onClick: () => setDrawer(''),
                            children: "CLOSE"
                        })
                    ] }),
                    _jsxs("form", { className: "account-drawer__form", onSubmit: saveProfile, children: [
                        _jsxs("label", { children: [
                            "FIRST NAME",
                            _jsx("input", { name: "firstName", defaultValue: user.firstName, required: true })
                        ] }),
                        _jsxs("label", { children: [
                            "LAST NAME",
                            _jsx("input", { name: "lastName", defaultValue: user.lastName, required: true })
                        ] }),
                        _jsxs("label", { children: [
                            "EMAIL",
                            _jsx("input", { value: user.email, disabled: true, readOnly: true })
                        ] }),
                        _jsxs("label", { children: [
                            "COUNTRY",
                            _jsx("input", { name: "country", defaultValue: user.country || 'Italy', required: true })
                        ] }),
                        _jsxs("label", { children: [
                            "PHONE",
                            _jsx("input", { name: "phone", type: "tel", defaultValue: user.phone || '' })
                        ] }),
                        _jsx("button", {
                            className: "button button--black account-drawer__primary",
                            type: "submit",
                            children: "SAVE PROFILE"
                        })
                    ] })
                ] })
            }),

            _jsx(OverlayPanel, {
                open: drawer === 'address',
                onClose: () => setDrawer(''),
                side: "right",
                label: address ? "Edit address" : "Add address",
                className: "account-drawer",
                children: _jsxs("div", { className: "account-drawer__shell", children: [
                    _jsxs("div", { className: "account-drawer__head", children: [
                        _jsx("span", { children: address ? "EDIT ADDRESS" : "ADD ADDRESS" }),
                        _jsx("button", {
                            className: "close-button",
                            onClick: () => setDrawer(''),
                            children: "CLOSE"
                        })
                    ] }),
                    _jsxs("form", { className: "account-drawer__form", onSubmit: saveAddress, children: [
                        _jsxs("div", { className: "account-drawer__split", children: [
                            _jsxs("label", { children: [
                                "FIRST NAME",
                                _jsx("input", {
                                    name: "firstName",
                                    defaultValue: address?.firstName || user.firstName,
                                    required: true
                                })
                            ] }),
                            _jsxs("label", { children: [
                                "LAST NAME",
                                _jsx("input", {
                                    name: "lastName",
                                    defaultValue: address?.lastName || user.lastName,
                                    required: true
                                })
                            ] })
                        ] }),
                        _jsxs("label", { children: [
                            "ADDRESS",
                            _jsx("input", { name: "address1", defaultValue: address?.address1 || '', required: true })
                        ] }),
                        _jsxs("label", { children: [
                            "ADDRESS LINE 2",
                            _jsx("input", { name: "address2", defaultValue: address?.address2 || '' })
                        ] }),
                        _jsxs("div", { className: "account-drawer__split", children: [
                            _jsxs("label", { children: [
                                "POSTAL CODE",
                                _jsx("input", { name: "postalCode", defaultValue: address?.postalCode || '', required: true })
                            ] }),
                            _jsxs("label", { children: [
                                "CITY",
                                _jsx("input", { name: "city", defaultValue: address?.city || '', required: true })
                            ] })
                        ] }),
                        _jsxs("label", { children: [
                            "COUNTRY",
                            _jsx("input", {
                                name: "country",
                                defaultValue: address?.country || user.country || 'Italy',
                                required: true
                            })
                        ] }),
                        _jsxs("label", { children: [
                            "PHONE",
                            _jsx("input", {
                                name: "phone",
                                type: "tel",
                                defaultValue: address?.phone || user.phone || ''
                            })
                        ] }),
                        _jsx("button", {
                            className: "button button--black account-drawer__primary",
                            type: "submit",
                            children: address ? "SAVE ADDRESS" : "ADD ADDRESS"
                        }),
                        address && _jsx("button", {
                            className: "account-drawer__remove",
                            type: "button",
                            onClick: removeAddress,
                            children: "REMOVE ADDRESS"
                        })
                    ] })
                ] })
            }),

            _jsx(OverlayPanel, {
                open: drawer === 'order',
                onClose: () => setDrawer(''),
                side: "right",
                label: "Order details",
                className: "account-drawer account-order-drawer",
                children: latestOrder ? _jsxs("div", { className: "account-drawer__shell", children: [
                    _jsxs("div", { className: "account-drawer__head", children: [
                        _jsx("span", { children: "ORDER DETAILS" }),
                        _jsx("button", {
                            className: "close-button",
                            onClick: () => setDrawer(''),
                            children: "CLOSE"
                        })
                    ] }),
                    _jsxs("div", { className: "account-order-detail", children: [
                        _jsxs("div", { className: "account-order-detail__top", children: [
                            _jsxs("div", { children: [
                                _jsx("small", { children: "ORDER" }),
                                _jsx("strong", { children: latestOrder.id })
                            ] }),
                            _jsxs("div", { children: [
                                _jsx("small", { children: "STATUS" }),
                                _jsx("strong", { children: latestOrder.status })
                            ] }),
                            _jsxs("div", { children: [
                                _jsx("small", { children: "PLACED" }),
                                _jsx("strong", { children: formatDate(latestOrder.placedAt) })
                            ] })
                        ] }),

                        _jsx("div", { className: "account-order-detail__items", children:
                            resolvedOrderItems.map((line) => _jsxs("article", {
                                className: "account-order-line",
                                children: [
                                    _jsx(Link, {
                                        to: `/product/${line.product.slug}`,
                                        onClick: () => setDrawer(''),
                                        children: _jsx(ResponsiveImage, {
                                            src: line.product.images?.[0],
                                            sizes: "92px",
                                            alt: line.product.name,
                                            width: "180",
                                            height: "220"
                                        })
                                    }),
                                    _jsxs("div", { children: [
                                        _jsx(Link, {
                                            to: `/product/${line.product.slug}`,
                                            onClick: () => setDrawer(''),
                                            children: line.product.name
                                        }),
                                        _jsxs("p", { children: [
                                            line.color, " / ",
                                            line.product.category === 'Footwear' ? 'EU ' : '',
                                            line.size
                                        ] }),
                                        _jsxs("p", { children: ["QTY ", line.quantity] })
                                    ] }),
                                    _jsx("span", { children: formatPrice(line.unitPrice * line.quantity) })
                                ]
                            }, `${latestOrder.id}-${line.productId}`))
                        }),

                        _jsxs("div", { className: "account-order-detail__summary", children: [
                            _jsxs("div", { children: [
                                _jsx("span", { children: "SUBTOTAL" }),
                                _jsx("span", { children: formatPrice(latestOrder.subtotal) })
                            ] }),
                            _jsxs("div", { children: [
                                _jsx("span", { children: "DELIVERY" }),
                                _jsx("span", { children: latestOrder.shipping ? formatPrice(latestOrder.shipping) : "COMPLIMENTARY" })
                            ] }),
                            _jsxs("div", { className: "account-order-detail__total", children: [
                                _jsx("span", { children: "TOTAL" }),
                                _jsx("span", { children: formatPrice(latestOrder.total) })
                            ] })
                        ] }),

                        _jsxs("div", { className: "account-order-detail__meta", children: [
                            _jsxs("p", { children: [
                                _jsx("span", { children: "DELIVERY METHOD" }),
                                latestOrder.deliveryMethod
                            ] }),
                            _jsxs("p", { children: [
                                _jsx("span", { children: "TRACKING" }),
                                latestOrder.tracking
                            ] }),
                            latestOrder.deliveredAt && _jsxs("p", { children: [
                                _jsx("span", { children: "DELIVERED" }),
                                formatDate(latestOrder.deliveredAt)
                            ] })
                        ] })
                    ] })
                ] }) : null
            })
        ] });
    }

    return _jsxs(_Fragment, { children: [
        _jsx(Seo, {
            title: "Account",
            description: "BLACKHOPE customer account access.",
            path: "/account"
        }),
        _jsx("section", { className: "account-page", children:
            _jsxs("div", { className: "account-panel", children: [
                _jsx("p", { className: "eyebrow", children: "ACCOUNT" }),
                _jsxs("div", { className: "account-tabs", children: [
                    _jsx("button", {
                        className: mode === 'SIGN IN' ? 'active' : '',
                        onClick: () => setMode('SIGN IN'),
                        children: "SIGN IN"
                    }),
                    _jsx("button", {
                        className: mode === 'CREATE ACCOUNT' ? 'active' : '',
                        onClick: () => setMode('CREATE ACCOUNT'),
                        children: "CREATE ACCOUNT"
                    })
                ] }),
                _jsxs("form", { key: mode, onSubmit: submit, className: "account-form", children: [
                    mode === 'CREATE ACCOUNT' && _jsxs(_Fragment, { children: [
                        _jsxs("label", { children: [
                            "FIRST NAME",
                            _jsx("input", { name: "firstName", autoComplete: "given-name", required: true })
                        ] }),
                        _jsxs("label", { children: [
                            "LAST NAME",
                            _jsx("input", { name: "lastName", autoComplete: "family-name", required: true })
                        ] })
                    ] }),
                    _jsxs("label", { children: [
                        "EMAIL",
                        _jsx("input", {
                            name: "email",
                            type: "email",
                            autoComplete: "email",
                            defaultValue: mode === 'SIGN IN' ? DEMO_ACCOUNT.email : '',
                            required: true
                        })
                    ] }),
                    mode !== 'FORGOT PASSWORD' && _jsxs("label", { children: [
                        "PASSWORD",
                        _jsx("input", {
                            name: "password",
                            type: "password",
                            autoComplete: mode === 'SIGN IN' ? "current-password" : "new-password",
                            defaultValue: mode === 'SIGN IN' ? DEMO_ACCOUNT.password : '',
                            minLength: 8,
                            required: true
                        })
                    ] }),
                    _jsx("button", {
                        className: "button button--black",
                        children: mode
                    })
                ] }),
                mode === 'SIGN IN' && _jsx("p", {
                    className: "account-preview-note",
                    children: "Client preview credentials are pre-filled. Select SIGN IN to open the customer view."
                }),
                mode === 'SIGN IN' && _jsx("button", {
                    className: "text-link account-forgot",
                    onClick: () => setMode('FORGOT PASSWORD'),
                    children: "FORGOT PASSWORD"
                }),
                mode === 'FORGOT PASSWORD' && _jsx("button", {
                    className: "text-link account-forgot",
                    onClick: () => setMode('SIGN IN'),
                    children: "BACK TO SIGN IN"
                }),
                notice && _jsx("p", {
                    className: "account-notice",
                    role: "status",
                    children: notice
                })
            ] })
        })
    ] });
}
