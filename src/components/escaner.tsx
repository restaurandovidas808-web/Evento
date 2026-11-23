"use client";

import { useEffect, useRef, useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { validarEntrada, type ResultadoPuerta } from "@/app/actions";

/**
 * Escáner de la puerta con la cámara del móvil. Sin apps.
 *
 * Reglas:
 * - Tres respuestas, con color + texto + sonido (no depende solo del color).
 * - El mismo QR no se procesa dos veces seguidas en 4 segundos (rebote de cámara).
 * - La validación real es en el servidor: aquí solo se muestra el resultado.
 */

const COLOR: Record<ResultadoPuerta["estado"] | "espera", string> = {
  valido: "valido",
  repetido: "repetido",
  invalido: "invalido",
  espera: "espera",
};

function pitar(tipo: "ok" | "aviso" | "error") {
  try {
    const ctx = new AudioContext();
    const sonido = (freq: number, inicio: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.value = 0.15;
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + inicio);
      osc.stop(ctx.currentTime + inicio + dur);
    };
    if (tipo === "ok") sonido(880, 0, 0.12);
    if (tipo === "aviso") { sonido(660, 0, 0.1); sonido(660, 0.18, 0.1); }
    if (tipo === "error") sonido(220, 0, 0.45);
    setTimeout(() => ctx.close(), 1000);
  } catch {
    // Sin audio disponible: el color y el texto bastan.
  }
}

export function Escaner() {
  const [resultado, setResultado] = useState<ResultadoPuerta | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [manual, setManual] = useState("");
  const ultimo = useRef<{ texto: string; t: number }>({ texto: "", t: 0 });
  const puertaRef = useRef<HTMLInputElement>(null);

  async function procesar(texto: string) {
    const ahora = Date.now();
    if (ocupado) return;
    if (texto === ultimo.current.texto && ahora - ultimo.current.t < 4000) return;
    ultimo.current = { texto, t: ahora };

    setOcupado(true);
    const puerta = puertaRef.current?.value || "puerta";
    const r = await validarEntrada(texto, puerta);
    setResultado(r);
    setOcupado(false);

    if (r.estado === "valido") pitar("ok");
    else if (r.estado === "repetido") pitar("aviso");
    else pitar("error");
  }

  useEffect(() => {
    if (!resultado) return;
    const t = setTimeout(() => setResultado(null), 15000);
    return () => clearTimeout(t);
  }, [resultado]);

  return (
    <section className="puerta">
      <div className="campo" style={{ marginBottom: 14 }}>
        <label htmlFor="puerta">Nombre de esta puerta (opcional)</label>
        <input id="puerta" ref={puertaRef} placeholder="Puerta principal" defaultValue="" />
      </div>

      <div className="visor">
        <Scanner
          onScan={(codigos) => {
            const primero = codigos[0]?.rawValue;
            if (primero) procesar(primero);
          }}
          onError={() => {
            /* Sin permiso de cámara: el código manual sigue funcionando. */
          }}
          constraints={{ facingMode: "environment" }}
          scanDelay={300}
          components={{ finder: true }}
        />
      </div>

      <div className={`resultado ${resultado ? COLOR[resultado.estado] : "espera"}`} role="status" aria-live="assertive">
        {!resultado ? (
          <p className="grande">{ocupado ? "Comprobando…" : "Acerca el QR a la cámara"}</p>
        ) : resultado.estado === "valido" ? (
          <>
            <p className="grande">✅ ENTRA</p>
            <p className="detalle">{resultado.nombre}</p>
            <p className="detalle" style={{ fontSize: 14, opacity: 0.85 }}>
              Código {resultado.codigo} · {resultado.hora}
            </p>
          </>
        ) : resultado.estado === "repetido" ? (
          <>
            <p className="grande">⚠️ YA ENTRÓ</p>
            <p className="detalle">{resultado.nombre}</p>
            <p className="detalle" style={{ fontSize: 14, opacity: 0.85 }}>
              Primer acceso a las {resultado.hora || "—"} · comprueba con la persona
            </p>
          </>
        ) : (
          <>
            <p className="grande">❌ NO VÁLIDO</p>
            <p className="detalle">{resultado.motivo}</p>
          </>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (manual.trim()) procesar(manual.trim());
          setManual("");
        }}
        style={{ marginTop: 18, display: "grid", gap: 10 }}
      >
        <div className="campo" style={{ marginBottom: 0 }}>
          <label htmlFor="manual">Sin móvil: escribe el código (EV-XXXXXX)</label>
          <input
            id="manual"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            autoCapitalize="characters"
            autoComplete="off"
            style={{ textTransform: "uppercase", letterSpacing: ".12em", fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}
          />
        </div>
        <button type="submit" className="boton secundario" disabled={ocupado}>
          Comprobar código
        </button>
      </form>
    </section>
  );
}
