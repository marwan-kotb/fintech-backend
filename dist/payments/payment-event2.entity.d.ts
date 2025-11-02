export declare class PaymentEvent2 {
    id: string;
    provider: 'stripe';
    providerEventId: string;
    orderId: string;
    type: string;
    payload: any;
    createdAt: Date;
}
