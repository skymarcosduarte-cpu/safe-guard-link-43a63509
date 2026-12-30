# Reducción a Tránsito Seguro y SOS
- [x] Detener tareas de cada minuto, limpiar registros técnicos e instancia Tiny.
- [x] Retirar sismos, noticias, comunidad, mapa general, Internet gratuito, Red Mesh, Detector, chats, simulacros y monitoreo.
- [x] Ubicación sólo durante un viaje o al enviar un SOS; comprobado con cuenta temporal.
- [ ] Publicar la versión 2.10.0 (espera autorización del dueño).
- [ ] Después de publicar: retirar del servidor las funciones sin uso (fetch-fires, fetch-hazard-feeds, fetch-owm-weather, fetch-rss-news, fetch-skyalert, fetch-smn-alerts, fetch-ssn, fetch-ssn-rss, github-*, notify-clave100-chat, notify-quake-damage, notify-responder-contact, quake-alert-dispatch, send-drill-notifications, send-message-push, send-web-push, trigger-drill-alert). La versión publicada anterior todavía llama a varias.
- [ ] Después de publicar: registrar 2.10.0 como versión mínima para que todos actualicen.
- [ ] Revisar memoria, conexiones y cobro a las 24 y 72 horas (cuando el dueño lo pida).

# Tránsito Seguro: botón Nuevo Viaje
- [x] Cambiar «Nuevo» por «Nuevo Viaje», con letra más grande, relleno amplio y resplandor que late cada 1.8 s; en teléfono va en su propia fila bajo el título.
- [x] Verificado con cuenta temporal en iPhone (390×844), teléfono pequeño (320×568) y escritorio: el botón se ve completo, sin tapar el título, y al pulsarlo abre «Registrar Viaje» con los seis medios; cincuenta y nueve pruebas pasan; dato de prueba eliminado.

# AlertaQR en RecurSOS
- [x] Añadir al final de RecurSOS la tarjeta «Imprime tu Código QR de AlertaQR gratis» con ícono de código QR y apertura de https://alertaqr.com en pestaña nueva.
- [x] Verificado con cuenta temporal en escritorio: la tarjeta aparece hasta abajo y al pulsarla abre https://alertaqr.com/ mientras la app sigue abierta; dato de prueba eliminado.

# Tránsito Seguro: autobús y medios de transporte
- [x] Registrar Auto, Avión, Helicóptero, Bicicleta, Moto y Autobús con un ícono propio para cada opción.
- [x] Guardar empresa y placas del autobús; mostrar los datos en tarjetas, mapa, enlace y mensajes compartidos.
- [x] Cincuenta y nueve pruebas pasan; viaje real de autobús creado y leído en teléfono simulado con empresa ADO Prueba y placas BUS-777; dato de prueba eliminado.

# Ritmo de compresiones RCP
- [x] Incorporar en RecurSOS el metrónomo local a 110/min con sonido, pulso visual, vibración compatible y pantalla completa sin abrir otro sitio.
- [x] Dos pruebas automatizadas pasan; recurso real probado aisladamente en teléfono y escritorio: sonido a 110/min, detención, pantalla completa y pausa al salir; sin errores ni desbordamiento.
- [x] Acceso completo verificado con cuenta temporal autorizada en iPhone simulado: Inicio → RecurSOS → Ritmo de compresiones → Iniciar → Metrónomo activo → Detener → Metrónomo detenido.

# CDMX advisories
- [x] Fetch recent road, rain and transport publications with source and timestamps.
- [x] Integrate transit panel and verify signed-in loading and unavailable-source states; normalization tests pass.
- [x] Live loading verified: SMN official rain forecast + media reports for roads/transport.

# Internet gratuito CDMX
- [x] Incorporar 36 sitios del documento oficial ADIP–Telmex: Benito Juárez (1), Coyoacán (5), Miguel Hidalgo (9), Cuauhtémoc (13), Tlalpan (3) y Venustiano Carranza (5); total 975. Mostrar documento sin fecha/disponibilidad no confirmada, excluir registros contradictorios y duplicados. Veinte pruebas pasan y detalles de XOCO/Venustiano Carranza verificados en escritorio/móvil.
- [ ] Incorporar Cuajimalpa: el listado ADIP–Telmex no contiene esa alcaldía y el mapa/catálogo general oficial no responde; faltan coordenadas oficiales verificables.
- [x] Obtener 934 ubicaciones elegibles del Atlas de Riesgos oficial, con procedencia y fecha; excluir cinco reportes de falla.
- [x] Añadir Internet gratuito CDMX al selector de ubicaciones, con marcadores y detalles.
- [x] Cinco pruebas de datos y visualización aislada de la capa real en móvil/escritorio; desactivación retira marcadores.
- [x] Ampliar con cinco sitios oficiales históricos adicionales: cuatro en Iztapalapa y uno en Tlalpan; total 939. Deduplicar puntos de acceso coincidentes, excluir coordenadas inválidas, mostrar fecha de origen 2017 y conservar cada fuente ante fallos de actualización.
- [x] Diez pruebas de normalización y cobertura pasan; ventanas de detalle de la capa real verificadas en escritorio y móvil.
- [ ] Completar otras alcaldías: el catálogo general de ADIP sigue sin responder; no se obtuvieron otros datos descargables verificables.
- [ ] Verificar selección desde el mapa autenticado: no existe una sesión disponible y no pudo generarse para el solicitante.

# Inicio más rápido y limpio
- [x] Entrar directamente sin bienvenida automática; conservar ayuda en Ajustes.
- [x] Reducir saludo y botones; sustituir usuarios conectados por noticias de emergencias, accidentes y sismos.
- [x] Comprobar Inicio autenticado, noticia real, navegación a Comunidad y ausencia de desbordamiento en teléfono; cinco pruebas del filtro pasan.
