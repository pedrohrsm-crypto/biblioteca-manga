import type { Metadata } from 'next';
import './globals.css';
import { AplicarTema } from '@/components/previa/tema';
import { SCRIPT_TEMA } from '@/components/previa/tema-chave';

export const metadata: Metadata = {
  title: { default: 'Biblioteca', template: '%s · Biblioteca' },
  description: 'Leia os seus livros em EPUB e os seus mangás em CBZ no celular e continue de onde parou.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} /></head>
      <body className="flex min-h-screen flex-col bg-fundo text-texto">
        <a href="#conteudo" className="pular-para-conteudo">Pular para o conteúdo</a>
        <AplicarTema />
        {children}
      </body>
    </html>
  );
}
