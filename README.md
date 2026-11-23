# Evento solidario · Cambrils · 17 dic 2026

Web de inscripción gratuita con QR, aforo de 350 plazas, panel de organización y escáner de puerta.

## Qué hace
- **Portada** con cartel, vídeo promocional (cuando subas el archivo), cómo funciona y contador de plazas en vivo.
- **Inscripción** (`/inscribete`): nombre, apellidos, móvil, email opcional y consentimiento RGPD.
- **Entrada** (`/entrada/...`): QR personal firmado, código EV-XXXXXX, descargar, compartir.
- **Recuperar entrada** (`/mi-entrada`): la persona escribe su código y ve su QR.
- **Panel** (`/admin`): contadores, lista con búsqueda, enlaces, WhatsApp y CSV.
- **Puerta** (`/admin/puerta`): escáner con la cámara. Verde ENTRA, ámbar YA ENTRÓ, rojo NO VÁLIDO.

## Puesta en marcha (una vez)

1. **Supabase**: crea un proyecto nuevo (con el correo de la organización). En *SQL Editor* pega y ejecuta `supabase/schema.sql` completo.
2. **Claves**: en Supabase → *Project Settings → API* copia la URL y la `service_role` key.
3. **Variables**: copia `.env.example` a `.env.local` y rellena:
   - `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `ENTRADAS_FIRMA_SECRET` → genera una con `openssl rand -hex 32` (o cualquier cadena larga)
   - `ADMIN_PASSWORD` → la contraseña del panel
   - `NEXT_PUBLIC_SITE_URL` → la URL pública (en local `http://localhost:3000`)
4. **Probar en local**: `npm install` y luego `npm run dev`. Abre http://localhost:3000.
5. **Publicar**: sube el repo a GitHub (rama + PR) y conecta Vercel. Pega las mismas variables en *Settings → Environment Variables*. Ojo: no uses `vercel link --yes`.

## Cambiar datos del evento
Todo está en `src/config/evento.ts`: fecha, lugar, textos, cierre de inscripciones, consentimiento y colores.
El aforo real está en la tabla `config_evento` de Supabase (por defecto 350). Para cambiarlo: `update config_evento set aforo = 300 where id = 1;`

## Vídeo y flyer
Pon los archivos en `public/media/`: `promo.mp4` y `flyer.jpg` (o `flyer.png`). Aparecen solos al recargar.

## Reglas de seguridad (no tocar)
- Los QR llevan una firma HMAC: sin `ENTRADAS_FIRMA_SECRET` no se puede fabricar una entrada válida.
- El aforo se controla dentro de la base de datos: dos inscripciones a la vez no pueden pasarse del límite.
- Una entrada solo se marca como usada una vez (`entrado_at is null`), también si dos puertas escanean a la vez.
- Ningún dato personal se expone al público: las tablas no tienen acceso directo desde el navegador.
- Antes de publicar, revisa el texto de consentimiento con tu asesor.
