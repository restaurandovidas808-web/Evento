import { redirect } from "next/navigation";

// La web es solo la página de inscripción: la portada manda directamente al formulario.
export default function Raiz() {
  redirect("/inscribete");
}
