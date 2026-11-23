"use client";

/** Filtra la tabla ya renderada por nombre, móvil o código. Sin recargar la página. */
export function BuscadorInscritos() {
  function filtrar(valor: string) {
    const termino = valor.trim().toLowerCase();
    document.querySelectorAll<HTMLTableRowElement>("#tabla-inscritos tbody tr[data-buscable]").forEach((fila) => {
      fila.style.display = !termino || (fila.dataset.buscable ?? "").includes(termino) ? "" : "none";
    });
  }

  return (
    <input
      type="search"
      placeholder="Buscar por nombre, móvil o código…"
      onInput={(e) => filtrar(e.currentTarget.value)}
      style={{
        width: "100%",
        font: "15px system-ui, sans-serif",
        color: "var(--tinta)",
        background: "var(--fondo-2)",
        border: "1px solid var(--linea)",
        borderRadius: 12,
        padding: "12px 14px",
      }}
    />
  );
}
