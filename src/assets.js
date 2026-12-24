export const ASSET_ROOT = globalThis.VIETMED_ASSET_ROOT || "/dist";
globalThis.VIETMED_ASSET_ROOT ??= ASSET_ROOT;
export const asset = (path) => `${ASSET_ROOT}/${String(path).replace(/^\/+/, "")}`;
