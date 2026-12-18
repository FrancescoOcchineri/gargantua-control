const CHIAVE = "gargantua.token";

export const leggiToken = () => localStorage.getItem(CHIAVE);
export const salvaToken = (token) => localStorage.setItem(CHIAVE, token);
export const cancellaToken = () => localStorage.removeItem(CHIAVE);
