import path from "node:path";
import type { NextConfig } from "next";

// La raíz de nexo-taller está dos niveles arriba. Así Next.js acepta los archivos
// compartidos de packages/dominio y packages/estilos.
const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "frontend-ucaldas-yanethm.fly.dev" }] },
  turbopack: { root: path.join(__dirname, "../..") },
};

export default nextConfig;

// Configura opciones de Next.js para la aplicación web.
