import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loja de Promoções | POKELUK",
  description: "Melhores promoções de celulares, tablets e periféricos gamer no Mercado Livre, Amazon e Shopee, com vendedores verificados.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
