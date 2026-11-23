import QRCode from "qrcode";
import { verificarToken } from "@/lib/token";

export const runtime = "nodejs";

/**
 * Devuelve el QR como PNG. Solo si la firma del token es válida:
 * no se fabrica un QR para texto cualquiera.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const limpio = decodeURIComponent(token);

  if (!verificarToken(limpio)) {
    return new Response("Entrada no válida", { status: 404 });
  }

  const png = await QRCode.toBuffer(limpio, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 720,
    color: { dark: "#111111", light: "#ffffff" },
  });

  const descargar = new URL(request.url).searchParams.get("descargar") === "1";

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, max-age=3600",
      ...(descargar ? { "Content-Disposition": `attachment; filename="entrada-qr.png"` } : {}),
    },
  });
}
