import { notFound, redirect } from "next/navigation";
import { evento } from "@/config/evento";
import { supabaseServidor } from "@/lib/supabase";
import { tokenFirmado, verificarToken } from "@/lib/token";
import { Cabecera, Pie } from "@/components/cabecera";
import { BotonesEntrada } from "@/components/botones-entrada";

export const dynamic = "force-dynamic";

export const metadata = { title: `Tu entrada · ${evento.nombre}`, robots: { index: false } };

export default async function PaginaEntrada({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ nueva?: string }>;
}) {
  const { token } = await params;
  const { nueva } = await searchParams;

  // Si la firma no cuadra, no se busca nada: ni siquiera se confirma que el uuid exista.
  const recibido = decodeURIComponent(token).trim();
  const uuid = verificarToken(recibido);
  if (!uuid) {
    // El panel envió enlaces con el uuid sin firmar. El uuid es aleatorio (no se puede adivinar),
    // así que si existe en la base de datos se lleva a la persona a su entrada firmada.
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(recibido)) notFound();
    const { data: existe } = await supabaseServidor()
      .from("asistentes")
      .select("token_uuid")
      .eq("token_uuid", recibido)
      .maybeSingle<{ token_uuid: string }>();
    if (!existe) notFound();
    redirect(`/entrada/${tokenFirmado(existe.token_uuid)}`);
  }

  const { data: persona } = await supabaseServidor()
    .from("asistentes")
    .select("nombre, apellidos, codigo, entrado_at")
    .eq("token_uuid", uuid)
    .maybeSingle<{ nombre: string; apellidos: string; codigo: string; entrado_at: string | null }>();

  if (!persona) notFound();

  const tokenLimpio = decodeURIComponent(token);
  const urlPagina = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/entrada/${tokenLimpio}`;
  const nombreCompleto = `${persona.nombre} ${persona.apellidos}`;

  return (
    <>
      <Cabecera />
      <main className="envoltorio">
        <article className="entrada">
          {nueva ? <p className="exito">¡Inscripción confirmada! Esta es tu entrada.</p> : null}
          <p className="sello">Entrada · {evento.nombre}</p>
          <h1>{persona.nombre}</h1>
          <p className="fecha-entrada">
            {evento.etiquetaFecha} · {evento.etiquetaHora}
            <br />
            {evento.lugar}, {evento.ciudad}
          </p>

          <div className="qr-marco">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/qr/${tokenLimpio}`} alt={`Código QR de la entrada de ${nombreCompleto}`} width={300} height={300} />
          </div>

          <p className="codigo" aria-label={`Código de entrada ${persona.codigo.split("").join(" ")}`}>
            {persona.codigo}
          </p>
          <p className="nombre">{nombreCompleto}</p>

          {persona.entrado_at ? (
            <p className="consejo" style={{ color: "#8a5f1d" }}>
              Esta entrada ya se ha usado. Si crees que es un error, acude a la organización.
            </p>
          ) : (
            <p className="consejo">
              Guarda esta página o descarga la imagen. Enseña el QR en la puerta. Es personal e
              intransferible.
            </p>
          )}

          <BotonesEntrada urlPagina={urlPagina} nombre={persona.nombre} codigo={persona.codigo} tokenQr={tokenLimpio} />
        </article>
      </main>
      <Pie />
    </>
  );
}
