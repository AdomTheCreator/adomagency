import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { useState } from 'react';
import { adminService } from '../../services/admin/AdminService.js';
import { AdminConfirm, AdminPageHead, AdminSheet, AdminStatus, AdminTable } from '../../components/admin/AdminUI.js';

const cleanSubs = (values) => [...new Set(values.map((value) => String(value || '').trim()).filter(Boolean))];

export default function AdminCategories() {
    const [version, setVersion] = useState(0);
    const [selected, setSelected] = useState(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [draftName, setDraftName] = useState('');
    const [draftSubs, setDraftSubs] = useState(['']);
    const [error, setError] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(false);
    const rows = adminService.getCategories();

    const refresh = () => setVersion((value) => value + 1);
    const startCreate = () => {
        setDraftName('');
        setDraftSubs(['']);
        setError('');
        setCreateOpen(true);
    };
    const openEdit = (row) => {
        setSelected(row);
        setDraftName(row.name);
        setDraftSubs(row.subcategories.length ? row.subcategories : ['']);
        setError('');
    };
    const updateSub = (index, value) => setDraftSubs((items) => items.map((item, itemIndex) => itemIndex === index ? value : item));
    const addSub = () => setDraftSubs((items) => [...items, '']);
    const removeSub = (index) => setDraftSubs((items) => items.length === 1 ? [''] : items.filter((_, itemIndex) => itemIndex !== index));

    const create = (event) => {
        event.preventDefault();
        setError('');
        try {
            adminService.createCategory(draftName, cleanSubs(draftSubs));
            setCreateOpen(false);
            refresh();
        } catch (reason) {
            setError(reason?.message === 'CATEGORY_EXISTS' ? 'ESISTE GIÀ UNA CATEGORIA CON QUESTO NOME.' : 'IL NOME DELLA CATEGORIA È OBBLIGATORIO.');
        }
    };

    const save = (event) => {
        event.preventDefault();
        setError('');
        try {
            const next = adminService.updateCategory(selected.name, {
                name: draftName,
                subcategories: cleanSubs(draftSubs),
                visible: selected.visible
            });
            setSelected(next);
            setDraftName(next.name);
            setDraftSubs(next.subcategories.length ? next.subcategories : ['']);
            refresh();
        } catch (reason) {
            setError(reason?.message === 'CATEGORY_EXISTS' ? 'ESISTE GIÀ UNA CATEGORIA CON QUESTO NOME.' : 'IMPOSSIBILE AGGIORNARE LA CATEGORIA.');
        }
    };

    const toggle = (row) => {
        adminService.setCategoryVisibility(row.name, !row.visible);
        if (selected?.name === row.name) setSelected({ ...selected, visible: !row.visible });
        refresh();
    };

    const removeCategory = () => {
        try {
            adminService.deleteCategory(selected.name);
            setSelected(null);
            setConfirmDelete(false);
            refresh();
        } catch {
            setConfirmDelete(false);
            setError('QUESTA CATEGORIA È UTILIZZATA DA ALCUNI PRODOTTI E NON PUÒ ESSERE ELIMINATA. RIASSEGNA PRIMA I PRODOTTI.');
        }
    };

    const subcategoryEditor = _jsxs('div', { className: 'admin-category-subeditor', children: [
        _jsxs('div', { className: 'admin-category-subeditor__head', children: [
            _jsx('span', { children: 'SOTTOCATEGORIE' }),
            _jsx('button', { type: 'button', className: 'admin-text-link', onClick: addSub, children: '+ AGGIUNGI SOTTOCATEGORIA' })
        ] }),
        _jsx('div', { className: 'admin-category-subeditor__rows', children: draftSubs.map((value, index) => _jsxs('div', { children: [
            _jsx('input', { value, onChange: (event) => updateSub(index, event.target.value), placeholder: 'NOME SOTTOCATEGORIA' }),
            _jsx('button', { type: 'button', onClick: () => removeSub(index), 'aria-label': 'Rimuovi sottocategoria', children: '×' })
        ] }, `subcategory-${index}`)) })
    ] });

    return _jsxs('div', { key: version, children: [
        _jsx(AdminPageHead, {
            eyebrow: 'CATALOGO',
            title: 'CATEGORIE',
            description: 'Crea qui la tassonomia del catalogo, quindi assegna categorie e sottocategorie dalla scheda prodotto.',
            action: _jsx('button', { className: 'admin-button admin-button--black', onClick: startCreate, children: 'CREA CATEGORIA' })
        }),
        _jsx('div', { className: 'admin-categories-table-view', children: _jsx(AdminTable, {
            rows,
            rowKey: 'name',
            onRowClick: openEdit,
            columns: [
                { key: 'name', label: 'CATEGORIA' },
                { key: 'subcategories', label: 'SOTTOCATEGORIE', render: (row) => row.subcategories.length ? row.subcategories.join(' · ') : '—' },
                { key: 'products', label: 'PRODOTTI' },
                { key: 'visible', label: 'STATO', render: (row) => _jsx(AdminStatus, { children: row.visible ? 'VISIBLE' : 'HIDDEN' }) },
                { key: 'action', label: 'AZIONE', render: (row) => _jsx('button', { className: 'admin-text-link', onClick: (event) => { event.stopPropagation(); toggle(row); }, children: row.visible ? 'NASCONDI' : 'MOSTRA' }) }
            ]
        }) }),

        _jsx('div', { className: 'admin-categories-mobile-list', children: rows.length ? rows.map((row) => _jsxs('button', {
            type: 'button',
            className: 'admin-category-mobile-card',
            onClick: () => openEdit(row),
            children: [
                _jsxs('div', { className: 'admin-category-mobile-card__head', children: [
                    _jsx('strong', { children: row.name }),
                    _jsx(AdminStatus, { children: row.visible ? 'VISIBLE' : 'HIDDEN' })
                ] }),
                _jsxs('div', { className: 'admin-category-mobile-card__meta', children: [
                    _jsxs('span', { children: [
                        _jsx('small', { children: 'SOTTOCATEGORIE' }),
                        _jsx('strong', { children: row.subcategories.length })
                    ] }),
                    _jsxs('span', { children: [
                        _jsx('small', { children: 'PRODOTTI' }),
                        _jsx('strong', { children: row.products })
                    ] })
                ] })
            ]
        }, row.name)) : _jsxs('div', { className: 'admin-category-mobile-empty', children: [
            _jsx('strong', { children: 'NESSUNA CATEGORIA' }),
            _jsx('p', { children: 'Crea una categoria per iniziare a organizzare il catalogo.' })
        ] }) }),

        _jsx(AdminSheet, { open: createOpen, onClose: () => setCreateOpen(false), title: 'CREA CATEGORIA', children: _jsxs('form', { className: 'admin-form', onSubmit: create, children: [
            _jsxs('label', { children: ['NOME CATEGORIA', _jsx('input', { value: draftName, onChange: (event) => setDraftName(event.target.value), placeholder: 'ES. ACCESSORI', required: true })] }),
            subcategoryEditor,
            error && _jsx('p', { className: 'admin-page-notice', role: 'status', children: error }),
            _jsx('button', { className: 'admin-button admin-button--black', children: 'CREA CATEGORIA' })
        ] }) }),

        _jsx(AdminSheet, { open: Boolean(selected), onClose: () => setSelected(null), title: selected?.name || 'CATEGORIA', children: selected ? _jsxs('form', { className: 'admin-form', onSubmit: save, children: [
            _jsxs('label', { children: ['NOME CATEGORIA', _jsx('input', { value: draftName, onChange: (event) => setDraftName(event.target.value), required: true })] }),
            subcategoryEditor,
            _jsxs('div', { className: 'admin-category-usage', children: [
                _jsx('span', { children: 'PRODOTTI CHE USANO LA CATEGORIA' }),
                _jsx('strong', { children: selected.products })
            ] }),
            error && _jsx('p', { className: 'admin-page-notice', role: 'status', children: error }),
            _jsxs('div', { className: 'admin-form__actions', children: [
                _jsx('button', { className: 'admin-button admin-button--black', children: 'SALVA CATEGORIA' }),
                _jsx('button', { type: 'button', className: 'admin-button admin-button--ghost', onClick: () => toggle(selected), children: selected.visible ? 'NASCONDI CATEGORIA' : 'MOSTRA CATEGORIA' }),
                _jsx('button', { type: 'button', className: 'admin-category-delete', disabled: selected.products > 0, onClick: () => setConfirmDelete(true), children: selected.products > 0 ? 'CATEGORIA IN USO' : 'ELIMINA CATEGORIA' })
            ] })
        ] }) : null }),

        _jsx(AdminConfirm, {
            open: confirmDelete,
            title: 'Eliminare questa categoria?',
            body: 'La categoria e le relative sottocategorie verranno rimosse dalla tassonomia locale del catalogo.',
            confirmLabel: 'ELIMINA CATEGORIA',
            onCancel: () => setConfirmDelete(false),
            onConfirm: removeCategory
        })
    ] });
}
