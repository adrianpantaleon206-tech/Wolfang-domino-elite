# Ficha inicial de Google Play

## Texto de la tienda

**Nombre:** Wolfang Dominó

**Descripción breve:** Dominó en línea por parejas, salas privadas, ranking e historial de partidas.

**Descripción completa:**

Juega dominó con Wolfang desde tu teléfono Android o desde la web. Crea una cuenta y comparte una mesa con otras personas.

- Juega partidas de dominó para cuatro participantes, en parejas.
- Crea una sala privada con código o busca una mesa en línea.
- Elige el puntaje objetivo y el tiempo de partida.
- Consulta tu perfil, resultados y estadísticas.
- Revisa el ranking público y guarda partidas para consultarlas después.
- Usa SITO para analizar jugadas y recibir sugerencias durante la partida.

Las partidas en línea, el perfil, las partidas guardadas y el ranking requieren conexión a internet. En las partidas en línea cada participante ve únicamente sus propias fichas mientras se juega.

## Seguridad de los datos: borrador para verificar en Play Console

- **Datos de cuenta:** nombre de usuario, correo electrónico e información de autenticación. La contraseña se envía para iniciar sesión y se almacena como hash.
- **Actividad de la app:** estadísticas, resultados, movimientos e historial de partidas; contenido de partidas guardadas.
- **Uso:** crear y autenticar cuentas, verificar el correo, habilitar partidas en línea y mostrar el perfil, el ranking y el historial.
- **Visibilidad:** el ranking muestra nombres de usuario y estadísticas; las partidas que el usuario marca públicas muestran su contenido y nombre de usuario.
- **Proveedores:** Render aloja la aplicación y PostgreSQL; la API de Gmail envía códigos de verificación y solicitudes de eliminación desde la cuenta autorizada por el operador.
- **Seguridad:** el servicio publicado usa HTTPS; las contraseñas y los tokens de sesión se guardan como hashes.
- **Eliminación:** disponible dentro de la app y en `https://wolfang-domino.onrender.com/account-deletion`; el historial competitivo relacionado se conserva anonimizado.

Confirma las categorías y opciones exactas que solicita el formulario vigente de Play Console, los proveedores activos y cualquier práctica del operador que no esté descrita aquí antes de enviar la declaración.

## Recursos preparados para la ficha

- Icono de alta resolución (512 × 512): `android/play-store-icon.png`.
- Gráfico promocional (1024 × 500): `android/play-store-feature.png`.

## Recursos pendientes para la ficha

- Capturas reales de la app en un dispositivo Android; oculta correos, nombres de usuario y códigos de sala de personas reales.
- Completar la identidad legal y el correo de contacto en la política pública.
- Revisar la política de Google Play sobre aplicaciones que muestran contenido web remoto.

## Novedades iniciales

Primera versión de Wolfang Dominó para Android: partidas en línea, salas privadas, estadísticas de jugador y ranking.
