export class UnconfiguredCommerceService {
    async createCheckoutSession(_input) {
        throw new Error('COMMERCE_SERVICE_NOT_CONNECTED');
    }
}
export const commerceService = new UnconfiguredCommerceService();
