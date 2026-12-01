export const MAX_QUANTITY= 100000;

export function isValidId(value) {
    const id= Number(value);
    return Number.isInteger(id) && id > 0 && id <= 2147483647;
}

export function isValidQuantity(value) {
    if (typeof value !== "number" && typeof value !== "string") return false;
    const quantity= Number(value);
    return Number.isFinite(quantity) && quantity > 0 && quantity <= MAX_QUANTITY;
}
