# M.A.T.S.: sólo Tránsito Seguro, en la instancia más chica

## Respuesta corta

Sí, las mediciones apoyan bajar de Medium a la instancia más chica. La app usa muy poco de lo que se paga.

- Hoy: unos 238 créditos por cada 30 días sólo por la base de datos.
- En la más chica: unos 56 créditos por cada 30 días. **Ahorro estimado: 182 créditos, 77% menos.**
- El ahorro viene del cambio de tamaño, no de quitar módulos. Quitar módulos baja la carga para que la instancia chica trabaje holgada, y ahorra cerca de 1.7 créditos más al mes.
- No hace falta cerrar el proyecto ni borrar datos de usuarios.

## Mediciones (30 dic 2026, 17:10 UTC)

| Qué | Resultado | Ventana |
|---|---|---|
| Tamaño actual | Medium, 713 horas encendida, 235.55 créditos | 1–30 dic |
| Memoria | 44% usada | Momento de la lectura |
| Conexiones | 11 de 120; 1 consulta activa | Momento de la lectura |
| Trabajo de la base | 32,392 segundos de consultas en total: cuando mucho 0.34% del tiempo | Desde el arranque del 11 sep, o antes |
| Lecturas resueltas en memoria | 99.997% | Igual que la anterior |
| Alertas por falta de recursos | Ninguna | Últimas 48 horas |
| Reinicios / bloqueos | 0 / 0 | Desde el 11 sep / acumulado |
| Disco | 27% usado; base de 1.84 GB | Momento de la lectura |
| Funciones | 143,129 llamadas, 1.43 créditos | 1–30 dic |
| Uso real | 10 viajes de 4 personas; 0 viajes activos ahora | Últimos 30 días |

**Qué no pude medir:** el porcentaje de CPU y los picos históricos de memoria y conexiones no están disponibles desde aquí. El 0.34% es tiempo de consultas, no CPU. Por eso el cambio se vigila y se puede revertir.

**Hallazgos**
- Unos 1.8 GB de la base son registros técnicos de tareas programadas. Los datos de la app ocupan cerca de 15 MB.
- Las tareas programadas hicieron unas 138,240 llamadas en 30 días, casi todas las del mes. Dos de ellas son la misma revisión de simulacros duplicada, cada minuto.
- La consulta de notificaciones tarda 1.1 segundos en promedio y suma 20% de todo el trabajo. Se corrige.

## Tamaño recomendado

| Tamaño | Créditos por 30 días encendida |
|---|---|
| Medium (actual) | 237.9 |
| Small | 120.7 |
| Micro | 74.3 |
| **Pico (recomendado)** | **55.7** |

El registro de cobros dice "pico" y "micro"; el selector de tamaño dice "Tiny" y "Mini". Por el orden parecen ser los mismos, pero no lo pude confirmar: lo compruebo con el primer cobro después del cambio.

Tu plan Pro incluye 20 créditos mensuales para Cloud, compartidos entre todos tus proyectos. Los montos de arriba son antes de ese descuento.

**Riesgo principal:** la memoria. El 44% es de una instancia más grande y no se traslada directo a la chica. Si aparecen lentitud, errores o memoria sostenida arriba de 85%, se sube a Mini (unos 74 créditos).

## Qué se queda

| Módulo | Consumo |
|---|---|
| **Tránsito Seguro**: viajes, seis transportes, mapa de viajeros, historial, enlace para familiares, llegada automática, avisos de atraso, reportes viales y avisos CDMX | Bajo; es lo único que usa la base de forma regular |
| Acceso, perfil, contactos de emergencia y Ajustes básicos | Mínimo |
| Ritmo de compresiones (RCP) | Sin consultas a la base |
| Directorio de Protección Civil y Cruz Roja | Sin consultas a la base |
| Guías de emergencia | Sin consultas a la base |
| Mapa de Internet gratuito (1,509 puntos ya guardados) | Sin consultas a la base |
| Enlaces a AlertaQR, Zello y auxilioenlinea.com | Ninguno |
| Red Mesh y Detector de Señales, sólo en la app instalada | Bluetooth; se apaga la copia por internet de Red Mesh |

Inicio quedará con Tránsito Seguro como botón principal y RecurSOS, Mapa de Internet, Ajustes y, en la app instalada, los dos módulos Bluetooth. Los módulos sin consultas aún gastan una cantidad mínima de tráfico al descargarse.

## Qué se quita

- **Sismos**: monitoreo, SkyAlert, reportes de daños y alerta sísmica masiva.
- **Botón de pánico y solicitudes de ayuda**, con sus avisos a la comunidad y seguimiento de rescatistas.
- **Comunidad**: noticias, AviSOS y Marketplace.
- **Chats** internos y comunitarios. Hubo 4 mensajes de 3 personas en 30 días; para contactar a un viajero quedará WhatsApp.
- **Clave 100 y simulacros.**
- **Mapa general** con usuarios conectados, incendios, ciclones, nubosidad y riesgos.
- **Centro de Monitoreo**, clima y noticias en Inicio.
- La señal de "conectado" y la ubicación continua cuando no hay un viaje activo.

**Importante:** sin botón de pánico, M.A.T.S. deja de enviar alertas SOS. RecurSOS conservará los teléfonos de emergencia para llamar directo. El botón se usó por última vez en febrero de 2026. Si quieres conservarlo, dímelo antes de aprobar; su costo directo es mínimo.

## Tareas programadas

| Tarea | Frecuencia | Decisión |
|---|---|---|
| Revisión de simulacros (1) | Cada minuto | Se detiene |
| Revisión de simulacros (2, duplicada) | Cada minuto | Se detiene |
| Alerta sísmica masiva | Cada minuto | Se detiene |
| Avisos de viajes atrasados | Cada 5 minutos | **Se conserva** (unos 0.09 créditos al mes) |
| Borrar viajes sin cerrar después de 72 horas | Cada hora | Se conserva |
| Limpieza de registros técnicos | Una vez al día | Nueva; evita que vuelvan a crecer |

En los teléfonos también se detienen las consultas a SkyAlert cada 10 segundos, las señales de conexión cada 25–30 segundos y las revisiones de sismos, clima, noticias y simulacros.

La pausa automática por inactividad no aplicará mientras existan los avisos de atraso. Por eso el cálculo supone la base encendida todo el día.

## Datos

**Se borra:** sólo registros técnicos de tareas programadas y respuestas internas, cerca de 1.8 GB. No contienen viajes ni información capturada por usuarios. No se pueden recuperar.

**Se conserva todo lo demás:**
- 159 cuentas, 135 perfiles y 38 contactos de emergencia.
- 224 viajes y 4,610 posiciones de recorridos.
- 725 mensajes, 14 anuncios, 7 eventos, 53 publicaciones de galería, 6 alertas de pánico y unos 210 MB de archivos.

Los datos de módulos retirados quedan guardados, pero ya no se verán en la app. Borrarlos casi no ahorra: los archivos costaron 0.02 créditos en diciembre. Si después quieres eliminarlos, primero te ofrezco una exportación y pido confirmación aparte.

## Orden de trabajo

1. **Bajar la carga:** detener las tres tareas, limpiar los registros técnicos, programar la limpieza diaria y corregir la consulta de notificaciones.
2. **Cambiar el tamaño:** confirmar que no haya viajes activos y pedirte aprobación en una tarjeta. La app se interrumpe uno o dos minutos. Aquí empieza el ahorro.
3. **Reducir la app:** quitar módulos, pantallas, botones y consultas; enviar ubicación sólo durante un viaje.
4. **Actualizar textos:** guía, instalación, Aviso de Privacidad y Ajustes, para no prometer alertas que ya no existen.
5. **Comprobar con una cuenta temporal:** registro, viaje, ubicación, enlace familiar, llegada y aviso de atraso, en celular y escritorio.
6. **Publicar** cuando lo autorices y pedir a los usuarios que actualicen.
7. **Vigilar:** revisar memoria, conexiones y errores al terminar el cambio y después de 24 y 72 horas, cuando me lo pidas. Confirmar el nuevo cobro.

## Detalles técnicos

- `cron.unschedule` para `trigger-clave100-drills`, `trigger-drill-alerts` y `quake-alert-dispatch`.
- `TRUNCATE` de `cron.job_run_details` y `net._http_response`; tarea diaria que conserva 7 días de `job_run_details`.
- Índice `notifications (user_id, created_at DESC)` y filtro `user_id` en `useNotifications.ts`.
- `App.tsx`: retirar hooks y capas globales de sismos, pánico, simulacros, mensajes, presencia y sincronización. Separar los de viajes: atraso, inactividad y llegada automática.
- `useBackgroundLocation` y `useLocation`: escribir en `user_locations` sólo con viaje activo; hoy esa escritura suma unas 265,000 llamadas acumuladas.
- `MapScreen` se sustituye por una vista que reutiliza `CdmxWifiLayer`.
- `MeshProvider`: no iniciar `internetBridge`; Bluetooth sin cambios. Comprobarlo requiere dos teléfonos reales.
- Conservar `register-with-invite`, `send-welcome-email`, `get-shared-trip`, `notify-trip-update`, `check-delayed-trips`, `push-overdue-trips`, `notify-nearby-report`, `fetch-cdmx-advisories` y las de distribución del APK.
- Retirar las funciones exclusivas de los módulos eliminados después de comprobar que nadie más las llama. Las tablas y sus permisos no cambian.
- Pruebas para dos reglas: sin viaje activo no se envía ubicación; con viaje activo sí.

## Opcional

- En diciembre se registraron 9.9 créditos por el monitoreo automático del proyecto. Desactivarlo sería un ahorro adicional.
- Cerrar la app por completo sólo tendría sentido si unos 56 créditos al mes siguen siendo demasiado: pausar la base dejaría sin servicio a Tránsito Seguro.
