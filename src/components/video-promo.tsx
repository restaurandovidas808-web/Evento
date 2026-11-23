"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Vídeo promocional con sonido y en bucle.
 *
 * Los navegadores no dejan arrancar un vídeo CON sonido sin que la persona haya tocado
 * antes la página. Por eso se intenta arrancar solo; si lo bloquean, aparece un botón
 * grande "Escuchar el vídeo" que lo pone en marcha con sonido al pulsarlo.
 * Cuando termina, vuelve a empezar (loop).
 */
export function VideoPromo({ src, titulo }: { src: string; titulo: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [bloqueado, setBloqueado] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.volume = 1;
    const intento = v.play();
    if (intento && typeof intento.catch === "function") {
      intento.catch(() => setBloqueado(true));
    }
  }, []);

  function escuchar() {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    v.play().then(() => setBloqueado(false)).catch(() => setBloqueado(true));
  }

  return (
    <>
      <video
        ref={ref}
        className="auth-video"
        src={src}
        loop
        playsInline
        preload="auto"
        aria-label={titulo}
        onEnded={(e) => {
          // Respaldo por si el navegador ignora el loop: vuelve a empezar.
          const v = e.currentTarget;
          v.currentTime = 0;
          v.play().catch(() => setBloqueado(true));
        }}
      />
      {bloqueado ? (
        <button type="button" className="auth-escuchar" onClick={escuchar}>
          ▶ Escuchar el vídeo
        </button>
      ) : null}
    </>
  );
}
