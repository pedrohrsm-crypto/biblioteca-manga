import type { Metadata } from 'next';
import { Faixa } from '@/components/previa/faixa';
import { Pagina, Voltar } from '@/components/previa/blocos';
import { EMAIL_AJUDA } from '@/components/previa/dados';
import { origemDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Ajuda' };

const PERGUNTAS: Array<{ id: string; p: string; r: string }> = [
  { id: 'formatos', p: 'Quais arquivos posso enviar?', r: 'Livros em EPUB e mangás em CBZ (um arquivo ZIP de imagens). Outros formatos, como PDF e MOBI, ainda não abrem.' },
  { id: 'drm-fonte', p: 'O meu livro não abre. O app está quebrado?', r: 'Provavelmente o arquivo tem proteção de cópia (DRM), como os livros comprados em algumas lojas. O app só abre arquivos sem DRM. Livros de domínio público e arquivos que você mesmo criou funcionam. O envio recusado não ocupa o seu espaço.' },
  { id: 'espaco', p: 'Quanto espaço eu tenho?', r: 'Cada conta tem 50 MB na demonstração. Um volume de mangá pode ter de 20 a 100 MB, então um volume grande pode não caber. A barra de espaço aparece na Estante e em Enviar.' },
  { id: 'outro-aparelho', p: 'Posso continuar a leitura em outro aparelho?', r: 'Sim. Ao abrir a obra, o leitor vai para a posição mais recente, de qualquer aparelho, e avisa quando a posição deste aparelho for outra.' },
  { id: 'excluir', p: 'Se eu apagar a conta, os meus arquivos somem?', r: 'Sim. Em Conta, você pode exportar a estante e depois excluir a conta. Os arquivos e os dados são apagados na hora, e pedimos a sua senha antes.' },
];

export default async function Ajuda({ searchParams }: PageProps<'/ajuda'>) {
  const volta = origemDe((await searchParams).de, '/');
  return (
    <>
      <Faixa tela="ajuda" />
      <Pagina largura="max-w-prose">
        <Voltar href={volta} />
        <div className="space-y-4 py-4">
          <h1 className="text-3xl font-bold">Ajuda</h1>
          <div className="space-y-2">
            {PERGUNTAS.map((q) => (
              <details key={q.id} id={q.id} className="rounded-md border border-borda">
                <summary className="flex min-h-11 cursor-pointer items-center px-3 font-semibold">{q.p}</summary>
                <p className="px-3 pb-3">{q.r}</p>
              </details>
            ))}
          </div>
          <section aria-labelledby="t-contato" className="space-y-2">
            <h2 id="t-contato" className="text-xl font-semibold">Não achou a resposta?</h2>
            <p>Escreva para o e-mail abaixo. Respondemos em até 2 dias úteis.</p>
            <a href={`mailto:${EMAIL_AJUDA}`} className="inline-flex min-h-11 min-w-11 items-center font-semibold underline underline-offset-4">{EMAIL_AJUDA}</a>
          </section>
        </div>
      </Pagina>
    </>
  );
}
