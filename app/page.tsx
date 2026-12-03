import Link from 'next/link';
import { Botao, Carregando, Erro, GradeDeCapas, Pagina } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { DO_ACERVO } from '@/components/previa/dados';
import { estadoDe } from '@/components/previa/telas';

export default async function Inicio({ searchParams }: PageProps<'/'>) {
  const estado = estadoDe('inicio', (await searchParams).estado);
  return (
    <>
      <Faixa tela="inicio" estado={estado} />
      <Pagina largura="max-w-4xl">
        <header className="flex min-h-11 items-center justify-between gap-2">
          <p className="text-xl font-bold">Biblioteca</p>
          <Botao href="/entrar">Entrar</Botao>
        </header>
        <div className="space-y-8 py-6">
          <section className="space-y-3">
            <h1 className="text-3xl font-bold">Seus livros e mangás num lugar só</h1>
            <p className="max-w-prose text-texto-suave">
              Envie os seus arquivos EPUB e CBZ, leia no celular e volte sempre à página em que parou, em qualquer aparelho.
              Seus arquivos são só seus: nada é compartilhado.
            </p>
            <p className="max-w-prose text-texto-suave">Esta demonstração tem 2 contas, abertas por convite.</p>
          </section>
          <section aria-labelledby="t-vitrine" className="space-y-3">
            <h2 id="t-vitrine" className="text-xl font-semibold">Acervo de domínio público</h2>
            {estado === 'carregando' ? <Carregando rotulo="Carregando a vitrine…" linhas={2} /> : null}
            {estado === 'indisponivel' ? (
              <Erro
                titulo="A vitrine não carregou agora"
                texto="O resto da página continua funcionando. Você já pode entrar; a vitrine volta quando recarregar."
                acoes={<><Botao href="/">Tentar de novo</Botao><Botao href="/entrar" variante="secundario">Entrar</Botao></>}
              />
            ) : null}
            {estado === 'normal' ? <><GradeDeCapas obras={DO_ACERVO.slice(0, 4)} href={(o) => `/entrar?obra=${o.id}`} /><p className="text-sm text-texto-suave">Toque numa obra para entrar e começar a ler.</p></> : null}
          </section>
        </div>
        <footer className="flex flex-wrap gap-2 border-t border-borda pt-4">
          <Link href="/ajuda?de=inicio" className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">Ajuda</Link>
          <Link href="/termos?de=inicio" className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">Termos e privacidade</Link>
        </footer>
      </Pagina>
    </>
  );
}
