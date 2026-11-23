/**
 * Fondo de líneas de nivel (tipo mapa topográfico), dibujado en SVG propio.
 * Se genera en el servidor: no pesa nada y no depende de ninguna imagen externa.
 */
function curvas(total: number) {
  const trazos: { d: string; i: number }[] = [];
  for (let i = 0; i < total; i += 1) {
    const base = 40 + i * 13;
    const amp = 40 + (i % 5) * 14;
    const fase = i * 0.42;
    const puntos: string[] = [];
    for (let x = -40; x <= 640; x += 20) {
      const y =
        base +
        Math.sin(x / 90 + fase) * amp +
        Math.cos(x / 47 - fase * 1.3) * (amp * 0.35) +
        Math.sin((x + i * 30) / 160) * 18;
      puntos.push(`${x === -40 ? "M" : "L"}${x},${y.toFixed(1)}`);
    }
    trazos.push({ d: puntos.join(" "), i });
  }
  return trazos;
}

export function Paisaje() {
  const trazos = curvas(26);
  return (
    <svg
      className="paisaje"
      viewBox="0 0 600 700"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="pl-oro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0c36a" />
          <stop offset=".5" stopColor="#d9a441" />
          <stop offset="1" stopColor="#b5562a" />
        </linearGradient>
        <filter id="pl-suave" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
      </defs>
      <rect width="600" height="700" fill="url(#pl-oro)" opacity=".92" />
      <g fill="none" stroke="#fff3dc" strokeOpacity=".5" strokeWidth="1.2" filter="url(#pl-suave)">
        {trazos.map((t) => (
          <path key={t.i} d={t.d} />
        ))}
      </g>
    </svg>
  );
}
