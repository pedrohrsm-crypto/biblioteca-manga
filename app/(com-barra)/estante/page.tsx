import type { Metadata } from 'next';
import Link from 'next/link';
import { BarraDeUso, Botao, CartaoObra, Capa, Carregando, Erro, Pagina, Progresso, Vazio } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { DA_ESTANTE, DO_ACERVO, USADO_MB, type Obra } from '@/components/previa/dados';
import { estadoDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Estante' };

const FILTROS = [{ id: 'todas', rotulo: 'Todas' }, { id: 'lendo', rotulo: 'Lendo' }, { id: 'quero', rotulo: 'Quero ler' }, { id: 'lido', rotulo: 'Lidas' }] as const;
type Filtro = (typeof FILTROS)[number]['id'];

function Filtros({ atual }: { atual: Filtro }) {
  return (
    <nav aria-label="Filtrar a estante">
      <ul className="flex flex-wrap gap-2">
        {FILTROS.map((f) => (
          <li key={f.id}>
            <Link
              href={f.id === 'todas' ? '/estante' : `/estante?filtro=${f.id}`}
              aria-current={f.id === atual ? 'true' : undefined}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-borda px-3 aria-[current=true]:border-primaria aria-[current=true]:bg-primaria aria-[current=true]:text-texto-na-primaria"
            >
              {f.rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ContinuarLendo({ obra }: { obra: Obra }) {
  return (
    <section aria-labelledby="t-continuar" className="space-y-2">
      <h2 id="t-continuar" className="text-xl font-semibold">Continuar lendo</h2>
      <Link href={`/ler/${obra.id}`} className="flex min-h-11 gap-3 rounded-md border border-primaria bg-superficie p-3">
        <Capa obra={obra} className="w-20 shrink-0" />
        <span className="min-w-0 flex-1 space-y-2">
          <span className="block font-bold">{obra.titulo}</span>
          <span className="block text-sm text-texto-suave">{obra.posicao} · parou neste aparelho</span>
          <Progresso valor={obra.progresso} rotulo={`${obra.progresso}% lido`} />
          <span className="block font-semibold text-primaria">Continuar lendo</span>
        </span>
      </Link>
    </section>
  );
}

export default async function Estante({ searchParams }: PageProps<'/estante'>) {
  const q = await searchParams;
  const estado = estadoDe('estante', q.estado);
  const filtro: Filtro = estado === 'sem-resultado' ? 'lido' : (FILTROS.find((f) => f.id === q.filtro)?.id ?? 'todas');
  const lendo = DA_ESTANTE.find((o) => o.status === 'lendo');
  const lista = estado === 'sem-leitura' ? DA_ESTANTE.filter((o) => o.status !== 'lendo') : DA_ESTANTE;
  const filtrada = estado === 'sem-resultado' ? [] : filtro === 'todas' ? lista : lista.filter((o) => o.status === filtro);
  const vazia = estado === 'vazia';
  return (
    <>
      <Faixa tela="estante" estado={estado} />
      <Pagina>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Estante</h1>
          {estado === 'carregando' ? <Carregando rotulo="Carregando a sua estante…" /> : null}
          {estado === 'erro' ? (
            <Erro
              titulo="Não foi possível carregar a sua estante"
              texto="Os seus arquivos estão salvos. Confira a conexão e tente de novo; se continuar, abra a Ajuda."
              acoes={<><Botao href="/estante">Tentar de novo</Botao><Botao href="/ajuda?de=conta" variante="secundario">Abrir a Ajuda</Botao></>}
            />
          ) : null}
          {estado === 'boas-vindas' ? (
            <section aria-labelledby="t-bv" className="space-y-3">
              <h2 id="t-bv" className="text-xl font-semibold">Bem-vindo! Comece por aqui</h2>
              <p className="text-texto-suave">Estas 3 obras são do acervo de domínio público. Leia agora ou envie os seus próprios arquivos.</p>
              <ul className="space-y-3">{DO_ACERVO.slice(0, 3).map((o) => <CartaoObra key={o.id} obra={o} href={`/obra/${o.id}?de=acervo`} />)}</ul>
              <Botao href="/enviar" variante="secundario">Enviar um arquivo</Botao>
            </section>
          ) : null}
          {['normal', 'vazia', 'sem-resultado', 'sem-leitura'].includes(estado) ? (
            <>
              {estado !== 'vazia' && estado !== 'sem-leitura' && lendo ? <ContinuarLendo obra={lendo} /> : null}
              <BarraDeUso usadoMb={vazia ? 0 : USADO_MB} />
              {vazia ? (
                <Vazio titulo="A sua estante está vazia" texto="Você excluiu todas as obras. Envie um arquivo ou comece por uma obra do acervo." acoes={<><Botao href="/enviar">Enviar um arquivo</Botao><Botao href="/acervo" variante="secundario">Ver o acervo</Botao></>} />
              ) : (
                <section aria-labelledby="t-obras" className="space-y-3">
                  <h2 id="t-obras" className="text-xl font-semibold">Suas obras</h2>
                  <Filtros atual={filtro} />
                  {filtrada.length > 0 ? (
                    <ul className="space-y-3">{filtrada.map((o) => <CartaoObra key={o.id} obra={o} href={`/obra/${o.id}?de=estante`} />)}</ul>
                  ) : (
                    <Vazio titulo={`Nenhuma obra em "${FILTROS.find((f) => f.id === filtro)?.rotulo}"`} texto="Nenhuma obra combina com este filtro agora." acoes={<Botao href="/estante" variante="secundario">Limpar o filtro</Botao>} />
                  )}
                </section>
              )}
              {!vazia ? (
                <section aria-labelledby="t-rec" className="space-y-2">
                  <h2 id="t-rec" className="text-xl font-semibold">Recomendações</h2>
                  <p>Porque você leu Machado de Assis: <strong>O Alienista</strong>.</p>
                  <Botao href="/recomendacoes" variante="secundario">Ver todas as recomendações</Botao>
                </section>
              ) : null}
            </>
          ) : null}
          <p className="text-sm text-texto-suave">Uma obra do acervo entra na sua estante quando você começa a lê-la.</p>
        </div>
      </Pagina>
    </>
  );
}
