import "./globals.css";

export const metadata = {
  title: "Sorteio do Bicho",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
