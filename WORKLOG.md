# WORKLOG · Evento solidario Cambrils · 17 dic 2026

## 23/11/2026 — Sistema de inscripción creado
- Proyecto nuevo y aislado (no toca vida-nueva-reus). Misma arquitectura probada: QR firmado (HMAC), aforo bloqueado en base de datos, escáner de puerta.
- Aforo 350 controlado en Postgres (`registrar_asistente`, con bloqueo `for update`): dos inscripciones a la vez no pueden pasarse del límite.
- Pendiente de Moisés: crear proyecto Supabase, ejecutar `supabase/schema.sql`, rellenar `.env.local`, subir vídeo y flyer a `public/media`, decidir nombre definitivo y cierre de inscripciones.

## 23/11/2026 (tarde) — Datos corregidos
- Nombre del evento: **Dimensión de Gloria**. Organiza: Restauración Vida Nueva (no es evento solidario).
- Cierre de inscripciones: **10/12/2026**. Bloque de donación voluntaria visible (opcional; enlace en DONACION_URL).
- Flyer regenerado en Canva (DAHbwuLVBF0) y exportado a public/media/flyer.png. El flyer antiguo "Evento solidario" (DAHbwdiA5E8) quedó obsoleto: borrarlo en Canva.
- Pendiente de Moisés: proyecto Supabase, schema.sql, variables de entorno, publicación en Vercel, vídeo promo.

## 23/11/2026 (noche) — Estado para mañana
- Web en vivo: https://evento-sage-phi.vercel.app (proyecto "evento", cuenta moises group). /inscribete muestra 350 plazas.
- Pendiente: probar inscripción → QR → escaneo → segundo escaneo; borrar las pruebas; rotar la clave secreta de Supabase (se pegó en el chat).
- Vídeo promo en public/media/promo.mp4 (256x480, baja resolución).
- Mañana: Moisés hará 30 vídeos; empezar por ahí.

## 25/11/2026 — Aforo reducido a 300
- Aforo pasa de 350 a 300 en `src/config/evento.ts`, `supabase/schema.sql` y README.
- Al llegar a 300 inscritos, la web se cierra sola (`registrar_asistente` devuelve «agotado» y `leerAforo` marca cerradas). Cierre por fecha: 10/12/2026 23:59 (ya estaba).
- Pendiente de Moisés: en Supabase → SQL Editor ejecutar `update config_evento set aforo = 300 where id = 1;` (la base de datos aún tiene 350 y es la que manda).

## 17/12/2026 — Arreglo: «Ver QR» del panel no abría
- El panel enlazaba a `/entrada/<uuid>` sin firma y la web respondía 404 (también en el botón WhatsApp). Ahora el enlace va firmado.
- Los enlaces sin firma ya enviados redirigen a la entrada correcta.
