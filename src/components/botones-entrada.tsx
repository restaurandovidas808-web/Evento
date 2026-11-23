"use client";

import { useState } from "react";
import { evento } from "@/config/evento";

/** Compartir y descargar la entrada. Usa el menú nativo del móvil si existe. */
export function BotonesEntrada({
  urlPagina,
  nombre,
  codigo,
  tokenQr,
}: {
  urlPagina: string;
  nombre: string;
  codigo: string;
  tokenQr: string;
}) {
  const [copiado, setCopiado] = useState(false);

  const texto = `Mi entrada para ${evento.nombre} (${evento.etiquetaFecha}, ${evento.etiquetaHora}). Código ${codigo}. Enlace: ${urlPagina}`;

  async function compartir() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: evento.nombre, text: texto, url: urlPagina });
        return;
      } catch {
        // Cancelado por la persona: no hace falta hacer nada más.
        return;
      }
    }
    await copiar();
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(urlPagina);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      window.prompt("Copia este enlace:", urlPagina);
    }
  }

  const enlaceWhatsapp = `https://wa.me/?text=${encodeURIComponent(texto)}`;

  return (
    <div className="acciones">
      <a className="boton" href={`/api/qr/${tokenQr}?descargar=1`} download={`entrada-${codigo}.png`}>
        Descargar mi QR
      </a>
      <a className="boton secundario" href={enlaceWhatsapp} target="_blank" rel="noopener noreferrer" style={{ color: "#1b160f", borderColor: "#c9bfae", background: "#fff" }}>
        Enviar por WhatsApp
      </a>
      <button type="button" className="boton secundario" onClick={compartir} style={{ color: "#1b160f", borderColor: "#c9bfae", background: "transparent" }}>
        {copiado ? "Enlace copiado ✓" : "Compartir o copiar enlace"}
      </button>
      <p className="consejo" style={{ marginTop: 4 }}>
        Consejo: guarda el enlace también. Si pierdes el QR, puedes volver a verlo con tu código.
      </p>
    </div>
  );
}
