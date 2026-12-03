import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Comida Caseira das Tias — comida de casa, feita com carinho",
  description: "Conheça o cardápio demonstrativo da Comida Caseira das Tias.",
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
