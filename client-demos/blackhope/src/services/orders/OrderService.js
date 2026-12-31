const DEMO_ORDERS = [
    {
        id: 'BH-260821-014',
        customerId: 'demo-client-001',
        status: 'DELIVERED',
        placedAt: '2026-08-21T10:42:00.000Z',
        deliveredAt: '2026-08-25T15:18:00.000Z',
        currency: 'EUR',
        subtotal: 580,
        shipping: 0,
        total: 580,
        tracking: 'BH-IT-260821014',
        deliveryMethod: 'STANDARD DELIVERY',
        items: [
            { productId: 'bh001', quantity: 1, size: '42', color: 'BLACK', unitPrice: 320 },
            { productId: 'bh006', quantity: 1, size: 'M', color: 'BLACK', unitPrice: 260 }
        ]
    }
];

export class LocalOrderService {
    async listForCustomer(customerId) {
        return DEMO_ORDERS
            .filter((order) => order.customerId === customerId)
            .sort((a, b) => b.placedAt.localeCompare(a.placedAt));
    }

    async getForCustomer(customerId, orderId) {
        return DEMO_ORDERS.find((order) =>
            order.customerId === customerId && order.id === orderId
        ) || null;
    }
}

export const orderService = new LocalOrderService();
