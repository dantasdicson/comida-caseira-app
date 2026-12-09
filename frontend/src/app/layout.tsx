import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Comida Caseira das Tias — comida de casa, feita com carinho",
  description: "Comida caseira feita com carinho. Escolha seu prato favorito.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
