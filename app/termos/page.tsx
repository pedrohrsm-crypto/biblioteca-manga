import type { Metadata } from 'next';
import { Faixa } from '@/components/previa/faixa';
import { Pagina, Voltar } from '@/components/previa/blocos';
import { origemDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Termos e privacidade' };

// Texto de wireframe: o jurídico final é do cliente (controlador, na LGPD) e entra na alta fidelidade.
export default async function Termos({ searchParams }: PageProps<'/termos'>) {
  const volta = origemDe((await searchParams).de, '/');
  return (
    <>
      <Faixa tela="termos" />
      <Pagina largura="max-w-prose">
        <Voltar href={volta} />
        <article className="space-y-4 py-4">
          <h1 className="text-3xl font-bold">Termos e privacidade</h1>
          <h2 className="text-xl font-semibold">O que guardamos</h2>
          <ul className="list-disc space-y-1 pl-6">
            <li>O seu e-mail, para a sua conta.</li>
            <li>Os arquivos que você envia, só para você abri-los.</li>
            <li>A sua posição de leitura e as suas preferências, para você continuar de onde parou.</li>
          </ul>
          <h2 className="text-xl font-semibold">Quem vê os seus dados</h2>
          <p>Só você. Nada é compartilhado entre contas, e o histórico do que você lê é tratado como dado sensível.</p>
          <h2 className="text-xl font-semibold">Seus direitos</h2>
          <p>Você pode exportar a estante e excluir a conta a qualquer momento, em Conta. Excluir apaga os arquivos e os dados na hora.</p>
          <h2 className="text-xl font-semibold">Termos de uso</h2>
          <p>Envie apenas arquivos que você tem o direito de ter. O acervo é de domínio público. Esta é uma demonstração: ela pode ser reiniciada e não tem garantia de disponibilidade.</p>
        </article>
      </Pagina>
    </>
  );
}
