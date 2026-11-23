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
