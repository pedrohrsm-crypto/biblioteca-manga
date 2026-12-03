// Telas do leitor logado: Estante, Acervo, Enviar, Obra, Recomendações e Conta levam a barra de
// navegação. Início, Entrar, Ajuda, Termos e o Leitor ficam fora deste grupo, sem a barra.
import { Navegacao } from '@/components/previa/navegacao';

export default function LayoutComBarra({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      {children}
      <Navegacao />
    </div>
  );
}
