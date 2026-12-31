import { jsx as _jsx, jsxs as _jsxs } from 'react/jsx-runtime';
import { useState } from 'react';
import { adminService } from '../../services/admin/AdminService.js';
import { AdminConfirm, AdminPageHead, AdminSheet, AdminStatus, AdminTable } from '../../components/admin/AdminUI.js';

const COLLECTION_IMAGE_MAX_SIZE = 8 * 1024 * 1024;
const COLLECTION_IMAGE_MAX_WIDTH = 2400;
const COLLECTION_IMAGE_QUALITY = 0.88;

const convertCollectionImageToWebp = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
        const image = new Image();
        image.onerror = reject;
        image.onload = () => {
            const scale = Math.min(1, COLLECTION_IMAGE_MAX_WIDTH / image.naturalWidth);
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
            const webp = canvas.toDataURL('image/webp', COLLECTION_IMAGE_QUALITY);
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

function CollectionImageEditor({ image, onChange, notice, setNotice }) {
    const upload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setNotice('SELEZIONA UN FILE IMMAGINE VALIDO.');
            return;
        }
        if (file.size > COLLECTION_IMAGE_MAX_SIZE) {
            setNotice('IMMAGINE TROPPO GRANDE. USA UN FILE SORGENTE FINO A 8 MB.');
            return;
        }

        try {
            const converted = await convertCollectionImageToWebp(file);
            onChange(converted.src);
            setNotice(`IMMAGINE COLLEZIONE CONVERTITA IN WEBP · ${converted.width}×${converted.height}px.`);
        } catch {
            setNotice('IMPOSSIBILE CONVERTIRE L’IMMAGINE IN WEBP.');
        }
    };

    return _jsxs('section', { className: 'admin-collection-media', children: [
        _jsxs('div', { className: 'admin-collection-media__head', children: [
            _jsxs('div', { children: [
                _jsx('span', { children: 'COPERTINA COLLEZIONE' }),
                _jsx('small', { children: 'CONSIGLIATO 2400×1350 PX · 16:9 · MINIMO 1920×1080 PX' })
            ] }),
            _jsx('label', { className: 'admin-collection-upload', children: [
                image ? 'SOSTITUISCI FOTO' : 'CARICA FOTO',
                _jsx('input', { type: 'file', accept: 'image/*', onChange: upload })
            ] })
        ] }),

        image
            ? _jsxs('div', { className: 'admin-collection-media__preview', children: [
                _jsx('img', { src: image, alt: 'Anteprima copertina collezione' }),
                _jsxs('div', { children: [
                    _jsx('span', { children: 'COPERTINA ATTUALE' }),
                    _jsx('button', {
                        type: 'button',
                        onClick: () => {
                            onChange('');
                            setNotice('IMMAGINE COLLEZIONE RIMOSSA.');
                        },
                        children: 'RIMUOVI'
                    })
                ] })
            ] })
            : _jsxs('div', { className: 'admin-collection-media__empty', children: [
                _jsx('strong', { children: 'NESSUNA COPERTINA COLLEZIONE' }),
                _jsx('p', { children: 'Usa un’immagine orizzontale mantenendo il soggetto lontano dai bordi estremi, perché il sito applica un ritaglio responsive.' })
            ] }),

        _jsx('p', {
            className: 'admin-collection-media__guide',
            children: 'Quando necessario, le immagini vengono ridimensionate a una larghezza massima di 2400 px e convertite automaticamente in WebP prima del salvataggio locale.'
        }),

        notice && _jsx('p', { className: 'admin-collection-media__notice', role: 'status', children: notice })
    ] });
}

export default function AdminCollections() {
    const [version, setVersion] = useState(0);
    const [selected, setSelected] = useState(null);
    const [selectedImage, setSelectedImage] = useState('');
    const [createOpen, setCreateOpen] = useState(false);
    const [createImage, setCreateImage] = useState('');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [notice, setNotice] = useState('');
    const [mediaNotice, setMediaNotice] = useState('');

    const rows = adminService.getCollections();
    const refresh = () => setVersion((value) => value + 1);

    const openCollection = (row) => {
        setSelected(row);
        setSelectedImage(row.image || '');
        setNotice('');
        setMediaNotice('');
    };

    const openCreate = () => {
        setCreateOpen(true);
        setCreateImage('');
        setNotice('');
        setMediaNotice('');
    };

    const create = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        try {
            const next = adminService.createCollection({
                title: form.get('title'),
                subtitle: form.get('subtitle'),
                image: createImage,
                description: form.get('description'),
                visible: form.get('visible') === 'on'
            });
            setCreateOpen(false);
            setCreateImage('');
            refresh();
            openCollection(next);
            setNotice('COLLEZIONE CREATA.');
        } catch (error) {
            setNotice(error?.message === 'COLLECTION_TITLE_REQUIRED'
                ? 'IL NOME DELLA COLLEZIONE È OBBLIGATORIO.'
                : 'IMPOSSIBILE CREARE LA COLLEZIONE.');
        }
    };

    const save = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        try {
            const next = adminService.updateCollection(selected.slug, {
                title: form.get('title'),
                subtitle: form.get('subtitle'),
                image: selectedImage,
                description: form.get('description'),
                visible: form.get('visible') === 'on'
            });
            setSelected(next);
            setSelectedImage(next.image || '');
            refresh();
            setNotice('COLLEZIONE AGGIORNATA.');
        } catch (error) {
            setNotice(error?.message === 'COLLECTION_TITLE_REQUIRED'
                ? 'IL NOME DELLA COLLEZIONE È OBBLIGATORIO.'
                : 'IMPOSSIBILE AGGIORNARE LA COLLEZIONE.');
        }
    };

    const toggle = (row, event) => {
        event?.stopPropagation?.();
        const next = adminService.setCollectionVisibility(row.slug, !row.visible);
        if (selected?.slug === row.slug) {
            setSelected(next);
            setSelectedImage(next.image || '');
        }
        refresh();
        setNotice(next.visible ? 'COLLEZIONE VISIBILE.' : 'COLLEZIONE NASCOSTA.');
    };

    const requestDelete = (row) => {
        if (row.products > 0) {
            setNotice(`SPOSTA O RIMUOVI ${row.products} PRODOTTO${row.products === 1 ? '' : 'I'} DA QUESTA COLLEZIONE PRIMA DI ELIMINARLA.`);
            return;
        }
        setDeleteTarget(row);
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        try {
            adminService.deleteCollection(deleteTarget.slug);
            if (selected?.slug === deleteTarget.slug) setSelected(null);
            setDeleteTarget(null);
            refresh();
            setNotice('COLLEZIONE ELIMINATA.');
        } catch (error) {
            setDeleteTarget(null);
            setNotice(error?.message === 'COLLECTION_IN_USE'
                ? 'LA COLLEZIONE CONTIENE ANCORA PRODOTTI E NON PUÒ ESSERE ELIMINATA.'
                : 'IMPOSSIBILE ELIMINARE LA COLLEZIONE.');
        }
    };

    return _jsxs('div', { key: version, children: [
        _jsx(AdminPageHead, {
            eyebrow: 'CATALOGO',
            title: 'COLLEZIONI',
            description: 'Crea e gestisci le collezioni editoriali disponibili per i prodotti e per il sito pubblico.',
            action: _jsx('button', {
                className: 'admin-button admin-button--black',
                onClick: openCreate,
                children: 'CREA COLLEZIONE'
            })
        }),

        notice && _jsx('p', { className: 'admin-page-notice', role: 'status', children: notice }),

        _jsx('div', { className: 'admin-collections-table-view', children: _jsx(AdminTable, {
            rows,
            rowKey: 'slug',
            onRowClick: openCollection,
            columns: [
                {
                    key: 'title',
                    label: 'COLLEZIONE',
                    render: (row) => _jsxs('div', { className: 'admin-collection-name admin-collection-name--with-image', children: [
                        row.image
                            ? _jsx('img', { src: row.image, alt: '' })
                            : _jsx('span', { className: 'admin-collection-name__placeholder' }),
                        _jsxs('div', { children: [
                            _jsx('strong', { children: row.title }),
                            _jsx('small', { children: row.slug })
                        ] })
                    ] })
                },
                {
                    key: 'subtitle',
                    label: 'SOTTOTITOLO EDITORIALE',
                    render: (row) => _jsx('span', {
                        className: row.subtitle ? 'admin-collection-subtitle' : 'admin-collection-subtitle is-empty',
                        children: row.subtitle || '—'
                    })
                },
                { key: 'products', label: 'PRODOTTI' },
                {
                    key: 'visible',
                    label: 'STATO',
                    render: (row) => _jsx(AdminStatus, { children: row.visible ? 'VISIBLE' : 'HIDDEN' })
                },
                {
                    key: 'action',
                    label: 'AZIONE',
                    render: (row) => _jsx('button', {
                        className: 'admin-text-link',
                        onClick: (event) => toggle(row, event),
                        children: row.visible ? 'NASCONDI' : 'MOSTRA'
                    })
                }
            ]
        }) }),

        _jsx('div', { className: 'admin-collections-mobile-list', children: rows.length ? rows.map((row) => _jsxs('button', {
            type: 'button',
            className: 'admin-collection-mobile-card',
            onClick: () => openCollection(row),
            children: [
                _jsx('div', { className: 'admin-collection-mobile-card__media', children:
                    row.image
                        ? _jsx('img', { src: row.image, alt: row.title })
                        : _jsx('span', { children: '—' })
                }),
                _jsxs('div', { className: 'admin-collection-mobile-card__content', children: [
                    _jsx('strong', { children: row.title }),
                    _jsxs('div', { className: 'admin-collection-mobile-card__foot', children: [
                        _jsxs('span', { children: [
                            _jsx('small', { children: 'PRODOTTI' }),
                            _jsx('strong', { children: row.products })
                        ] }),
                        _jsx(AdminStatus, { children: row.visible ? 'VISIBLE' : 'HIDDEN' })
                    ] })
                ] })
            ]
        }, row.slug)) : _jsxs('div', { className: 'admin-collection-mobile-empty', children: [
            _jsx('strong', { children: 'NESSUNA COLLEZIONE' }),
            _jsx('p', { children: 'Crea una collezione per iniziare a organizzare il catalogo editoriale.' })
        ] }) }),

        _jsx(AdminSheet, {
            open: Boolean(selected),
            onClose: () => setSelected(null),
            title: selected?.title || 'COLLEZIONE',
            wide: true,
            children: selected ? _jsxs('form', {
                className: 'admin-form admin-collection-editor admin-collection-editor--enhanced',
                onSubmit: save,
                children: [
                    _jsx(CollectionImageEditor, {
                        image: selectedImage,
                        onChange: setSelectedImage,
                        notice: mediaNotice,
                        setNotice: setMediaNotice
                    }),

                    _jsx('div', { className: 'admin-collection-section-title', children: 'INFORMAZIONI COLLEZIONE' }),

                    _jsxs('div', { className: 'admin-form__split', children: [
                        _jsxs('label', { children: [
                            'COLLECTION NAME',
                            _jsx('input', { name: 'title', defaultValue: selected.title, required: true })
                        ] }),
                        _jsxs('label', { children: [
                            'EDITORIAL SUBTITLE',
                            _jsx('input', {
                                name: 'subtitle',
                                defaultValue: selected.subtitle || '',
                                placeholder: 'FORM / STRUCTURE / MOVEMENT',
                                maxLength: 80
                            }),
                            _jsx('small', {
                                className: 'admin-collection-field-help',
                                children: 'Breve riga secondaria mostrata nelle card e nell’hero della collezione. Consigliate 2–5 parole.'
                            })
                        ] })
                    ] }),

                    _jsxs('label', { children: [
                        'DESCRIPTION',
                        _jsx('textarea', {
                            name: 'description',
                            defaultValue: selected.description || '',
                            rows: 5,
                            placeholder: 'Descrivi il concept della collezione, i materiali e la direzione visiva.'
                        })
                    ] }),

                    _jsxs('label', { className: 'admin-collection-visible', children: [
                        _jsx('input', { name: 'visible', type: 'checkbox', defaultChecked: selected.visible }),
                        _jsxs('div', { children: [
                            _jsx('span', { children: 'VISIBILE SUL SITO' }),
                            _jsx('small', { children: 'Le collezioni nascoste restano disponibili nell’Admin e nelle assegnazioni dei prodotti, ma non vengono mostrate pubblicamente.' })
                        ] })
                    ] }),

                    _jsxs('div', { className: 'admin-collection-meta', children: [
                        _jsxs('p', { children: [_jsx('span', { children: 'PRODOTTI' }), selected.products] }),
                        _jsxs('p', { children: [_jsx('span', { children: 'SLUG' }), selected.slug] })
                    ] }),

                    _jsxs('div', { className: 'admin-form__actions', children: [
                        _jsx('button', { className: 'admin-button admin-button--black', children: 'SALVA COLLEZIONE' }),
                        _jsx('button', {
                            type: 'button',
                            className: 'admin-button admin-button--ghost',
                            onClick: () => toggle(selected),
                            children: selected.visible ? 'NASCONDI COLLEZIONE' : 'MOSTRA COLLEZIONE'
                        })
                    ] }),

                    _jsx('button', {
                        type: 'button',
                        className: 'admin-collection-delete',
                        disabled: selected.products > 0,
                        onClick: () => requestDelete(selected),
                        children: selected.products > 0
                            ? `ELIMINAZIONE NON DISPONIBILE · ${selected.products} PRODOTTO${selected.products === 1 ? '' : 'I'} ASSEGNATO${selected.products === 1 ? '' : 'I'}`
                            : 'ELIMINA COLLEZIONE'
                    }),

                    _jsx('p', {
                        className: 'admin-form__note',
                        children: 'Rinominando una collezione vengono aggiornati automaticamente i prodotti associati. Una collezione può essere eliminata solo quando non è utilizzata da alcun prodotto.'
                    })
                ]
            }) : null
        }),

        _jsx(AdminSheet, {
            open: createOpen,
            onClose: () => setCreateOpen(false),
            title: 'CREA COLLEZIONE',
            wide: true,
            children: _jsxs('form', {
                className: 'admin-form admin-collection-editor admin-collection-editor--enhanced',
                onSubmit: create,
                children: [
                    _jsx(CollectionImageEditor, {
                        image: createImage,
                        onChange: setCreateImage,
                        notice: mediaNotice,
                        setNotice: setMediaNotice
                    }),

                    _jsx('div', { className: 'admin-collection-section-title', children: 'INFORMAZIONI COLLEZIONE' }),

                    _jsxs('div', { className: 'admin-form__split', children: [
                        _jsxs('label', { children: [
                            'COLLECTION NAME',
                            _jsx('input', { name: 'title', required: true, placeholder: 'NOME COLLEZIONE' })
                        ] }),
                        _jsxs('label', { children: [
                            'EDITORIAL SUBTITLE',
                            _jsx('input', {
                                name: 'subtitle',
                                placeholder: 'FORM / STRUCTURE / MOVEMENT',
                                maxLength: 80
                            }),
                            _jsx('small', {
                                className: 'admin-collection-field-help',
                                children: 'Breve riga secondaria mostrata nelle card e nell’hero della collezione. Consigliate 2–5 parole.'
                            })
                        ] })
                    ] }),

                    _jsxs('label', { children: [
                        'DESCRIPTION',
                        _jsx('textarea', {
                            name: 'description',
                            rows: 5,
                            placeholder: 'Descrivi il concept della collezione, i materiali e la direzione visiva.'
                        })
                    ] }),

                    _jsxs('label', { className: 'admin-collection-visible', children: [
                        _jsx('input', { name: 'visible', type: 'checkbox' }),
                        _jsxs('div', { children: [
                            _jsx('span', { children: 'VISIBILE SUL SITO' }),
                            _jsx('small', { children: 'Le nuove collezioni restano nascoste finché non le rendi esplicitamente visibili.' })
                        ] })
                    ] }),

                    _jsx('button', { className: 'admin-button admin-button--black', children: 'CREA COLLEZIONE' })
                ]
            })
        }),

        _jsx(AdminConfirm, {
            open: Boolean(deleteTarget),
            title: 'ELIMINARE LA COLLEZIONE?',
            body: deleteTarget
                ? `${deleteTarget.title} verrà rimossa dall’elenco delle collezioni. L’azione è disponibile solo quando non ci sono prodotti assegnati.`
                : '',
            confirmLabel: 'ELIMINA',
            onCancel: () => setDeleteTarget(null),
            onConfirm: confirmDelete
        })
    ] });
}
