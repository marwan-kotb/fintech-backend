export declare class PaymentEvent {
    id: string;
    provider: 'stripe';
    providerEventId: string;
    orderId: string;
    type: string;
    payload: any;
    createdAt: Date;
}
