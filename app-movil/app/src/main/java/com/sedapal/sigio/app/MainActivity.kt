package com.sedapal.sigio.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Divider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sedapal.sigio.app.network.ApiClient
import com.sedapal.sigio.app.network.CerrarOrdenRequest
import com.sedapal.sigio.app.network.LoginRequest
import com.sedapal.sigio.app.network.LoginResponse
import com.sedapal.sigio.app.network.OrdenDTO
import com.sedapal.sigio.app.network.RegistroAvanceRequest
import com.sedapal.sigio.app.network.TokenStore
import com.sedapal.sigio.app.ui.theme.SigioTheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            SigioTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    SigioApp()
                }
            }
        }
    }
}

@Composable
fun SigioApp() {
    var sesion by remember { mutableStateOf<LoginResponse?>(null) }

    if (sesion == null) {
        LoginScreen { respuesta -> sesion = respuesta }
    } else {
        OrdersScreen(
            sesion = sesion!!,
            onLogout = {
                TokenStore.token = null
                sesion = null
            }
        )
    }
}

@Composable
fun LoginScreen(onLogin: (LoginResponse) -> Unit) {
    var usuario by remember { mutableStateOf("admin") }
    var clave by remember { mutableStateOf("") }
    var cargando by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "SIGIO",
            style = MaterialTheme.typography.headlineMedium,
            color = MaterialTheme.colorScheme.primary
        )
        Text(
            text = "Gestion de ordenes de trabajo en campo",
            style = MaterialTheme.typography.bodyMedium
        )
        Spacer(Modifier.height(24.dp))

        OutlinedTextField(
            value = usuario,
            onValueChange = { usuario = it },
            label = { Text("Usuario") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(
            value = clave,
            onValueChange = { clave = it },
            label = { Text("Contrasena") },
            singleLine = true,
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(Modifier.height(16.dp))

        Button(
            onClick = {
                if (usuario.isBlank() || clave.isBlank()) {
                    error = "Ingrese usuario y contrasena"
                    return@Button
                }
                scope.launch {
                    cargando = true
                    error = null
                    try {
                        val respuesta = withContext(Dispatchers.IO) {
                            ApiClient.api.login(LoginRequest(usuario.trim(), clave))
                        }
                        val cuerpo = respuesta.body()
                        if (respuesta.isSuccessful && cuerpo != null) {
                            TokenStore.token = cuerpo.token
                            onLogin(cuerpo)
                        } else {
                            error = when (respuesta.code()) {
                                401 -> "Credenciales invalidas"
                                403 -> "El usuario no tiene acceso al sistema"
                                else -> "Error HTTP ${respuesta.code()}"
                            }
                        }
                    } catch (e: Exception) {
                        error = "No se pudo conectar con el servidor: ${e.message}"
                    } finally {
                        cargando = false
                    }
                }
            },
            enabled = !cargando,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (cargando) "Validando..." else "Ingresar")
        }

        error?.let {
            Spacer(Modifier.height(12.dp))
            Text(text = it, color = MaterialTheme.colorScheme.error, fontSize = 13.sp)
        }
    }
}

@Composable
fun OrdersScreen(sesion: LoginResponse, onLogout: () -> Unit) {
    var ordenes by remember { mutableStateOf<List<OrdenDTO>>(emptyList()) }
    var seleccionada by remember { mutableStateOf<OrdenDTO?>(null) }
    var cargando by remember { mutableStateOf(false) }
    var mensaje by remember { mutableStateOf<String?>(null) }
    var error by remember { mutableStateOf<String?>(null) }
    var modoCierre by remember { mutableStateOf(false) }

    var actividades by remember(seleccionada?.id) { mutableStateOf("") }
    var solucion by remember(seleccionada?.id) { mutableStateOf("") }
    var firmante by remember(seleccionada?.id) { mutableStateOf("") }
    var documento by remember(seleccionada?.id) { mutableStateOf("") }
    var conformidad by remember(seleccionada?.id) { mutableStateOf(true) }
    val scope = rememberCoroutineScope()

    fun refrescar() {
        scope.launch {
            cargando = true
            val (lista, err) = descargarOrdenesActivas()
            if (lista != null) {
                ordenes = lista
                error = null
            } else {
                error = err
            }
            cargando = false
        }
    }

    LaunchedEffect(Unit) { refrescar() }

    fun registrarAvance(orden: OrdenDTO, porcentaje: Int) {
        val id = orden.id ?: return
        if (actividades.isBlank() || solucion.isBlank()) {
            error = "Describa las actividades y la solucion antes de registrar el avance"
            return
        }
        scope.launch {
            cargando = true
            error = null
            mensaje = null
            try {
                val respuesta = withContext(Dispatchers.IO) {
                    ApiClient.api.registrarAvance(
                        id,
                        RegistroAvanceRequest(porcentaje, actividades.trim(), solucion.trim())
                    )
                }
                if (respuesta.isSuccessful) {
                    mensaje = "Avance registrado al ${respuesta.body()?.porcentajeAvance ?: porcentaje}%"
                    seleccionada = respuesta.body()
                    refrescar()
                } else {
                    error = mensajeError(respuesta.code(), respuesta.errorBody()?.string())
                }
            } catch (e: Exception) {
                error = "Sin conexion: ${e.message}"
            } finally {
                cargando = false
            }
        }
    }

    fun cerrarOrden(orden: OrdenDTO) {
        val id = orden.id ?: return
        if (solucion.isBlank()) {
            error = "La descripcion de la solucion es obligatoria para cerrar la orden"
            return
        }
        scope.launch {
            cargando = true
            error = null
            mensaje = null
            try {
                val respuesta = withContext(Dispatchers.IO) {
                    ApiClient.api.cerrarOrden(
                        id,
                        CerrarOrdenRequest(
                            descripcionSolucion = solucion.trim(),
                            observaciones = actividades.trim().ifBlank { null },
                            nombreFirmante = firmante.trim().ifBlank { null },
                            documentoFirmante = documento.trim().ifBlank { null },
                            conformidad = conformidad
                        )
                    )
                }
                if (respuesta.isSuccessful) {
                    mensaje = "Orden cerrada y enviada a revision. Acta #${respuesta.body()?.id}"
                    modoCierre = false
                    seleccionada = null
                    refrescar()
                } else {
                    error = mensajeError(respuesta.code(), respuesta.errorBody()?.string())
                }
            } catch (e: Exception) {
                error = "Sin conexion: ${e.message}"
            } finally {
                cargando = false
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("SIGIO Cuadrilla", style = MaterialTheme.typography.headlineMedium)
                Text(
                    text = "${sesion.username} - ${sesion.rol}",
                    style = MaterialTheme.typography.bodySmall
                )
            }
            TextButton(onClick = onLogout) { Text("Salir") }
        }

        Spacer(Modifier.height(8.dp))
        Divider()

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Ordenes activas (${ordenes.size})",
                fontWeight = FontWeight.SemiBold
            )
            TextButton(onClick = { refrescar() }, enabled = !cargando) { Text("Actualizar") }
        }

        if (cargando) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.Center
            ) {
                CircularProgressIndicator()
            }
        }

        mensaje?.let {
            Text(it, color = MaterialTheme.colorScheme.primary, fontSize = 13.sp)
            Spacer(Modifier.height(8.dp))
        }
        error?.let {
            Text(it, color = MaterialTheme.colorScheme.error, fontSize = 13.sp)
            Spacer(Modifier.height(8.dp))
        }

        if (ordenes.isEmpty() && !cargando) {
            Text(
                "No hay ordenes asignadas pendientes de atencion.",
                style = MaterialTheme.typography.bodyMedium
            )
        }

        ordenes.forEach { orden ->
            OrderCard(
                orden = orden,
                seleccionada = seleccionada?.id == orden.id,
                onSelect = {
                    seleccionada = orden
                    modoCierre = false
                    error = null
                    mensaje = null
                }
            )
        }

        seleccionada?.let { orden ->
            Spacer(Modifier.height(16.dp))
            Divider()
            Spacer(Modifier.height(12.dp))
            Text(
                text = "Orden ${orden.numeroOrden ?: orden.id}",
                fontWeight = FontWeight.SemiBold,
                fontSize = 18.sp
            )
            Text(
                text = "Estado: ${orden.estado} | Avance: ${orden.porcentajeAvance ?: 0}%",
                style = MaterialTheme.typography.bodySmall
            )
            Spacer(Modifier.height(12.dp))

            OutlinedTextField(
                value = actividades,
                onValueChange = { actividades = it },
                label = { Text("Actividades ejecutadas") },
                minLines = 2,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(
                value = solucion,
                onValueChange = { solucion = it },
                label = { Text("Descripcion de la solucion") },
                minLines = 2,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(12.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(
                    onClick = { registrarAvance(orden, 25) },
                    enabled = !cargando
                ) { Text("25%") }
                OutlinedButton(
                    onClick = { registrarAvance(orden, 50) },
                    enabled = !cargando
                ) { Text("50%") }
                OutlinedButton(
                    onClick = { registrarAvance(orden, 75) },
                    enabled = !cargando
                ) { Text("75%") }
                OutlinedButton(
                    onClick = { registrarAvance(orden, 100) },
                    enabled = !cargando
                ) { Text("100%") }
            }

            Spacer(Modifier.height(12.dp))

            if (!modoCierre) {
                Button(
                    onClick = { modoCierre = true },
                    enabled = !cargando && (orden.porcentajeAvance ?: 0) >= 100,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Cerrar orden y firmar acta")
                }
                if ((orden.porcentajeAvance ?: 0) < 100) {
                    Text(
                        "Registre el avance al 100% para habilitar el cierre.",
                        style = MaterialTheme.typography.bodySmall,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                }
            } else {
                Text("Acta de cierre", fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = firmante,
                    onValueChange = { firmante = it },
                    label = { Text("Nombre del firmante") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = documento,
                    onValueChange = { documento = it },
                    label = { Text("Documento del firmante") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(
                        checked = conformidad,
                        onCheckedChange = { conformidad = it }
                    )
                    Text("El ciudadano da conformidad con el trabajo")
                }
                Spacer(Modifier.height(8.dp))
                Button(
                    onClick = { cerrarOrden(orden) },
                    enabled = !cargando,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Confirmar cierre")
                }
                TextButton(
                    onClick = { modoCierre = false },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Cancelar")
                }
            }
        }

        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun OrderCard(
    orden: OrdenDTO,
    seleccionada: Boolean,
    onSelect: () -> Unit
) {
    Surface(
        color = if (seleccionada) {
            MaterialTheme.colorScheme.primary.copy(alpha = 0.12f)
        } else {
            MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.45f)
        },
        shape = MaterialTheme.shapes.medium,
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp)
        ) {
            Text(
                text = orden.numeroOrden ?: "Orden ${orden.id}",
                fontWeight = FontWeight.SemiBold
            )
            Text(
                text = "Estado: ${orden.estado}  |  Avance: ${orden.porcentajeAvance ?: 0}%",
                style = MaterialTheme.typography.bodySmall
            )
            TextButton(onClick = onSelect, modifier = Modifier.align(Alignment.End)) {
                Text(if (seleccionada) "Oculta" else "Atender")
            }
        }
    }
}

private suspend fun descargarOrdenesActivas(): Pair<List<OrdenDTO>?, String?> {
    return try {
        val respuesta = withContext(Dispatchers.IO) {
            ApiClient.api.listarOrdenes(size = 100)
        }
        if (respuesta.isSuccessful) {
            val activas = (respuesta.body()?.content ?: emptyList())
                .filter { it.estado != "CERRADA" }
            Pair(activas, null)
        } else {
            Pair(null, mensajeError(respuesta.code(), respuesta.errorBody()?.string()))
        }
    } catch (e: Exception) {
        Pair(null, "Sin conexion: ${e.message}")
    }
}

private fun mensajeError(codigo: Int, cuerpo: String?): String {
    val detalle = cuerpo?.let {
        Regex("\"message\"\\s*:\\s*\"([^\"]*)\"").find(it)?.groupValues?.get(1)
    }
    return when {
        !detalle.isNullOrBlank() -> detalle
        codigo == 401 -> "Sesion expirada o credenciales invalidas"
        codigo == 403 -> "No tiene permisos para esta operacion"
        else -> "Error HTTP $codigo"
    }
}
