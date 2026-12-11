package com.sedapal.sigio.app.network

/**
 * Almacen en memoria del token JWT de la sesion actual de la app.
 */
object TokenStore {
    @Volatile
    var token: String? = null
}
