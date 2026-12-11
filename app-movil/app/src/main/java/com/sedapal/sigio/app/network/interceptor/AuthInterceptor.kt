package com.sedapal.sigio.app.network.interceptor

import com.sedapal.sigio.app.network.TokenStore
import java.io.IOException
import okhttp3.Interceptor
import okhttp3.Response

/**
 * Agrega el token JWT a cada peticion cuando el usuario ha iniciado sesion.
 */
class AuthInterceptor : Interceptor {
    @Throws(IOException::class)
    override fun intercept(chain: Interceptor.Chain): Response {
        val original = chain.request()
        val token = TokenStore.token
        val request = if (!token.isNullOrBlank()) {
            original.newBuilder()
                .header("Authorization", "Bearer $token")
                .build()
        } else {
            original
        }
        return chain.proceed(request)
    }
}
