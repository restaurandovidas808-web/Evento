import type { Metadata, Viewport } from "next";
import { evento } from "@/config/evento";
import "./globals.css";

export const metadata: Metadata = {
  title: `${evento.nombre} · ${evento.etiquetaFecha}`,
  description: `${evento.subtitulo}. ${evento.lugar}, ${evento.ciudad}. Entrada gratuita con plazas limitadas.`,
  openGraph: {
    title: `${evento.nombre} · Entrada gratuita`,
    description: `${evento.etiquetaFecha} · ${evento.etiquetaHora} · ${evento.ciudad}`,
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: evento.colores.fondo,
  width: "device-width",
  initialScale: 1,
};

export default function RaizLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
