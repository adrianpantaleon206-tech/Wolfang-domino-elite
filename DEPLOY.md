# Publicar Wolfang en Render

Esta configuración prepara una instancia web de Node.js, Socket.IO y PostgreSQL. Al iniciar, `schema.sql` crea las tablas base si faltan y después se aplican las migraciones SQL incrementales.

## Jugar en PC y celular en la misma red

1. Conecta el PC y el celular a la misma red Wi-Fi.
2. En el PC, inicia la app con `npm start`. El servidor local escucha en la red para que otros dispositivos puedan conectarse.
3. Usa en el navegador del celular una de las direcciones `http://<IPv4-del-PC>:3000` que aparecen en la terminal. No uses `localhost` en el celular: ese nombre apuntaría al propio teléfono.
4. Si Windows pregunta por el Firewall, permite Node.js solo en redes privadas. No abras ni reenvíes el puerto al internet público.
5. Para jugar en línea entre los dos dispositivos, inicia sesión con cuentas distintas y confirmadas; crea una sala en uno y únete con el código desde el otro.

## Android y Google Play

La app Android usa Capacitor y abre `https://wolfang-domino.onrender.com`; el backend debe estar publicado y saludable para jugar. El APK de depuración sirve para probarlo desde **Actions → Build Android APK → Run workflow**; descarga el artefacto `wolfang-android-debug-apk`. Es temporal (30 días) y no es una publicación de Google Play.

Para preparar la publicación en Google Play:

1. Crea una cuenta de desarrollador de Google Play y habilita Play App Signing para la aplicación.
2. En PowerShell con `keytool` disponible, crea una clave de carga en una carpeta fuera del repositorio y guarda una copia segura:
   ```powershell
   keytool -genkeypair -v -keystore "$HOME\Documents\wolfang-upload-key.jks" -alias wolfang-upload -keyalg RSA -keysize 2048 -validity 10000
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("$HOME\Documents\wolfang-upload-key.jks")) | Set-Clipboard
   ```
   Guarda las contraseñas que te solicite. El segundo comando copia el valor Base64 al portapapeles. El archivo `.jks` también está excluido por `android/.gitignore`; nunca lo subas ni compartas sus contraseñas.
3. En **Settings → Secrets and variables → Actions** del repositorio, crea los secretos `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` y `ANDROID_KEY_PASSWORD`. El primero es el contenido del archivo `.jks` convertido a Base64.
4. En GitHub, ejecuta **Actions → Build Google Play bundle → Run workflow**. El workflow firma y compila el AAB y lo deja como artefacto `wolfang-google-play-aab` durante 30 días.
5. Descarga `app-release.aab` y súbelo primero a una pista de pruebas en Play Console; revisa allí la ficha, las pruebas requeridas y las declaraciones de datos antes de solicitar publicación.

El `applicationId` es `com.wolfang.domino`; no lo cambies después de crear la ficha de Play Console. El número de versión aumenta en cada ejecución del workflow. El logo suministrado ya se usa en la web, el icono Android, el icono de Play y las pantallas de inicio. La política y el flujo web de eliminación quedan en `https://wolfang-domino.onrender.com/privacy` y `https://wolfang-domino.onrender.com/account-deletion`; configura `PRIVACY_CONTACT_EMAIL`, `PRIVACY_OPERATOR_NAME` (nombre legal de la persona o entidad responsable) y `PRIVACY_OPERATOR_COUNTRY` en Render antes de publicarlos. El icono de 512 × 512 y el gráfico promocional de 1024 × 500 están en `android/play-store-icon.png` y `android/play-store-feature.png`; faltan capturas reales de la app en Android.

Como punto de partida para **Seguridad de los datos**, declara el correo y nombre de usuario usados para cuenta/verificación, y la actividad de juego (historial, resultados y partidas guardadas). Indica que no hay publicidad ni analítica en la app; los correos se envían mediante Gmail API y la app/base de datos están alojadas en Render. El ranking y las partidas guardadas que cada usuario marca públicas son visibles para otras personas. Confirma los proveedores y las respuestas del formulario en Play Console antes de enviarlo.

La app carga una web remota; verifica además que Google Play acepte su funcionalidad y contenido. Antes de publicar, completa la identidad legal y jurisdicción del operador en la política, ficha, capturas, formulario de seguridad de datos y pruebas requeridas por Play Console. El contenido de la ficha propuesto está en `PLAY_STORE_LISTING.md`. Este entorno no tiene Android SDK para compilar localmente; la publicación no es automática y requiere revisión en Play Console.

## Despliegue gratuito de prueba

Este Blueprint fija el servicio web y PostgreSQL al plan gratuito para evitar cargos de cómputo. Render advierte que los planes gratuitos no son para producción: la web se suspende tras 15 minutos sin tráfico y la base de datos gratuita expira a los 30 días (con una ventana de 14 días para actualizarla antes de que se borre). Úsalo solo para pruebas y no guardes datos importantes allí.

## Despliegue

1. En Render, selecciona **New → Blueprint** y conecta el repositorio privado.
2. Render leerá `render.yaml` y propondrá un servicio web y una base PostgreSQL gratuitos. Mantén ambos en la misma región y no cambies sus planes a opciones pagadas.
3. Antes de confirmar, comprueba el resumen de precios de Render. Si muestra un cargo o requiere cambiar de plan, detente y pide confirmación.
4. Render proporciona `DATABASE_URL`; no la copies al repositorio ni la compartas.
5. Espera a que el servicio quede disponible. Render usa `PORT` y la app escucha en `0.0.0.0`; la ruta de comprobación es `/api/health`.
6. Abre la URL `onrender.com`, crea dos cuentas desde dispositivos diferentes y prueba una sala privada y el emparejamiento público.

## Verificación de correo con Gmail API

El registro requiere un correo confirmado. El Blueprint usa Gmail API por HTTPS, así que no depende de un dominio propio ni del SMTP bloqueado en Render Free. Los mensajes salen de `wolfangpantaleon0@gmail.com`; las solicitudes de eliminación se envían al `PRIVACY_CONTACT_EMAIL` y permiten responder al correo indicado por la persona solicitante.

1. En Google Cloud crea un proyecto y habilita [Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com).
2. En Google Auth Platform configura el uso personal para la cuenta remitente y solicita únicamente el permiso `https://www.googleapis.com/auth/gmail.send`. Autoriza solo `wolfangpantaleon0@gmail.com`; las personas que juegan no necesitan iniciar sesión con Google.
3. Crea un cliente OAuth de tipo **Desktop app**. Copia el ID y el secreto en tu `.env` local (usa `.env.example` como referencia; `.env` no se debe subir al repositorio).
4. Ejecuta `npm run setup:gmail-oauth`, abre la URL que aparece y acepta el permiso desde la cuenta remitente. El asistente local usa un callback en `127.0.0.1`, PKCE y estado anti-CSRF; intercambia el código directamente con Google y muestra el refresh token solo en tu terminal.
5. En las variables privadas de Render configura `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` y `GOOGLE_OAUTH_REFRESH_TOKEN`. El Blueprint ya fija `EMAIL_PROVIDER=gmail-api` y `GMAIL_SENDER_EMAIL`; genera `EMAIL_CODE_SECRET` automáticamente.

Nunca pegues el secreto OAuth ni el refresh token en el chat, el código fuente o un issue. Guarda ambos solo en `.env` local ignorado por Git y en las variables privadas de Render. Si Google no ofrece uso personal o muestra una pantalla de advertencia distinta, detente y revisa la configuración antes de continuar; evita dejar el consentimiento en modo de prueba, ya que sus refresh tokens pueden caducar a los siete días. La migración `003_email_verification.sql` agrega los datos y desafíos de verificación; los códigos expiran en 10 minutos y se guardan como HMAC, no en texto plano.

El formulario público `/account-deletion` usa el mismo servicio de Gmail API para enviar las solicitudes al `PRIVACY_CONTACT_EMAIL`. Configura ese buzón y revisa manualmente las solicitudes para verificar la identidad antes de eliminar una cuenta.

Para crear el acceso de creador en una base local, ejecuta `npm run setup:creator` desde una terminal interactiva. El asistente solo funciona si `DATABASE_URL` apunta a localhost y no crea cuentas adicionales de creador. La contraseña se escribe en la terminal, no se guarda en el código ni se muestra. La cuenta creada queda verificada para esta instalación local y muestra la insignia «MAESTRO» al jugar.

## Notas

- La base de datos de Render comienza vacía; no copia automáticamente datos de la instalación local `WOLFANG`.
- Las salas y colas están en memoria. Si el servicio se reinicia, duerme o se actualiza, las partidas en curso terminan; no escales a varias instancias hasta añadir almacenamiento/coordinar salas entre procesos.
- Para un lanzamiento real, primero planifica una base de datos persistente y una instancia web siempre activa; actualiza los planes solo tras revisar y aprobar su precio.
- Para dominio propio, configúralo después de confirmar el primer despliegue y verifica que HTTPS esté activo.
- No publiques la base de datos directamente. El Blueprint limita conexiones a la red privada de Render.
