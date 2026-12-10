import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import "./esqueleto.css";
import "./componentes.css";
import { Cabecera } from "../components/Cabecera";
import { Proveedores } from "../components/Proveedores";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--fuente-dm-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--fuente-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NEXO · Central de héroes",
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body>
        <Proveedores>
          <Cabecera />
          {children}
        </Proveedores>
        <footer className="pie-app"><strong>NEXO</strong><span>Referencia visual del Reto 4 · Personajes originales</span><a href="https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/catalogo">Explorar API ↗</a></footer>
      </body>
    </html>
  );
}


//Define la estructura general de Nexo, incluyendo los estilos globales, las fuentes, los metadatos, la cabecera, los proveedores de contexto y el pie de página compartidos por toda la aplicación.