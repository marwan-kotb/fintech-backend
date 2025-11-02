"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentStatus = exports.PaymentMethod = exports.TxType = exports.Role = void 0;
var Role;
(function (Role) {
    Role["USER"] = "user";
    Role["MERCHANT"] = "merchant";
})(Role || (exports.Role = Role = {}));
var TxType;
(function (TxType) {
    TxType["DEPOSIT"] = "deposit";
    TxType["WITHDRAW"] = "withdraw";
    TxType["PURCHASE"] = "purchase";
    TxType["EARNING"] = "earning";
})(TxType || (exports.TxType = TxType = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["WALLET"] = "wallet";
    PaymentMethod["GATEWAY"] = "gateway";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["REQUIRES_PAYMENT"] = "requires_payment";
    PaymentStatus["PENDING"] = "pending";
    PaymentStatus["SUCCEEDED"] = "succeeded";
    PaymentStatus["FAILED"] = "failed";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
//# sourceMappingURL=enums.js.map