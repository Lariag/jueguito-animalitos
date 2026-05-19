// =============================================================================
// constants.js — Re-exporta accesos rápidos de CONFIG
// (No usar import/export; simplemente garantiza que CONFIG existe aquí)
// =============================================================================

// Verificación de carga (ayuda a detectar errores de orden de scripts)
if (typeof CONFIG === 'undefined') {
    throw new Error('constants.js: CONFIG no está definido. Asegúrate de cargar config.js antes.');
}

// Accesos rápidos (opcionales, convenientes en el código de entidades)
const TILE_SIZE = CONFIG.TILE_SIZE;
const TILE = CONFIG.TILE;
const DEPTH = CONFIG.DEPTH;