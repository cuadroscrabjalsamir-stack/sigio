package com.sedapal.sigio.app.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.PATCH
import retrofit2.http.Path
import retrofit2.http.Query

interface SigioApi {

    @POST("auth/login")
    fun login(@Body request: LoginRequest): Response<LoginResponse>

    @GET("incidencias/codigo/{ticket}")
    fun consultarEstado(@Path("ticket") ticket: String): Response<IncidenciaDTO>

    @GET("incidencias")
    fun listarIncidencias(
        @Query("estado") estado: String? = null,
        @Query("size") size: Int = 100
    ): Response<PageResponse<IncidenciaDTO>>

    @GET("ordenes")
    fun listarOrdenes(
        @Query("estado") estado: String? = null,
        @Query("size") size: Int = 100
    ): Response<PageResponse<OrdenDTO>>

    @POST("ordenes/asignar")
    fun asignarCuadrilla(@Body request: AsignarCuadrillaRequest): Response<OrdenDTO>

    @PATCH("ordenes/{id}/avance")
    fun registrarAvance(@Path("id") id: Long, @Body request: RegistroAvanceRequest): Response<OrdenDTO>

    @POST("ordenes/{id}/cerrar")
    fun cerrarOrden(@Path("id") id: Long, @Body request: CerrarOrdenRequest): Response<ActaDTO>

    @GET("zonas")
    fun listarZonas(): Response<List<ZonaDTO>>

    @GET("cuadrillas")
    fun listarCuadrillas(): Response<List<CuadrillaDTO>>
}

data class PageResponse<T>(
    val content: List<T> = emptyList(),
    val totalElements: Long = 0
)

data class LoginRequest(val username: String, val password: String)
data class LoginResponse(val token: String, val refreshToken: String, val username: String, val rol: String)

data class IncidenciaDTO(
    val id: Long? = null,
    val codigoTicket: String? = null,
    val estado: String? = null,
    val prioridad: String? = null,
    val tipo: String? = null,
    val descripcion: String? = null,
    val fechaRegistro: String? = null,
    val fechaLimiteSla: String? = null
)

data class OrdenDTO(
    val id: Long? = null,
    val numeroOrden: String? = null,
    val estado: String? = null,
    val porcentajeAvance: Int? = null,
    val incidenciaId: Long? = null,
    val cuadrillaId: Long? = null,
    val solucionAplicada: String? = null,
    val observaciones: String? = null
)

data class AsignarCuadrillaRequest(val incidenciaId: Long, val cuadrillaId: Long)
data class RegistroAvanceRequest(
    val porcentajeAvance: Int,
    val actividadesEjecutadas: String,
    val descripcionSolucion: String
)
data class CerrarOrdenRequest(
    val descripcionSolucion: String,
    val observaciones: String? = null,
    val firmaDigitalBase64: String? = null,
    val nombreFirmante: String? = null,
    val documentoFirmante: String? = null,
    val conformidad: Boolean = false
)
data class ActaDTO(val id: Long? = null, val estado: String? = null)
data class ZonaDTO(val id: Long? = null, val codigo: String? = null, val nombre: String? = null)
data class CuadrillaDTO(val id: Long? = null, val codigo: String? = null, val nombre: String? = null, val especialidad: String? = null)
