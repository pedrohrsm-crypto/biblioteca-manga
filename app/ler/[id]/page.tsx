import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Aviso, Botao, BotaoInerte, Capa, Erro, Progresso, Voltar } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { SeletorDeTema } from '@/components/previa/tema';
import { obraPorId, type Obra } from '@/components/previa/dados';
import { estadoDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Leitor' };

// Primeiras linhas de obras de domínio público; as demais mostram um texto de demonstração.
const TRECHOS: Record<string, string[]> = {
  o1: ['Uma noite destas, vindo da cidade para o Engenho Novo, encontrei num trem da Central um rapaz aqui do bairro, que eu conheço de vista e de chapéu.', 'Cumprimentou-me, sentou-se ao pé de mim, falou da lua e dos ministros, e acabou recitando-me versos.'],
  n1: ['O sertanejo é, antes de tudo, um forte.'],
  o3: ['Rubião fitava a enseada, — eram oito horas da manhã.'],
  o4: ['Algum tempo hesitei se devia abrir estas memórias pelo princípio ou pelo fim, isto é, se poria em primeiro lugar o meu nascimento ou a minha morte.'],
  a1: ['As crônicas de Itaguaí dizem que em tempos remotos vivera ali um certo médico, o Dr. Simão Bacamarte, filho da nobreza da terra e o maior dos médicos do Brasil, de Portugal e das Espanhas.'],
  a2: ['Verdes mares bravios de minha terra natal, onde canta a jandaia nas frondes da carnaúba;'],
};
// Endereço do Leitor que preserva a direção escolhida (`?direcao=ltr`) em todo link da tela.
function aqui(id: string, rtl: boolean, estado?: string): string {
  const q = new URLSearchParams();
  if (estado) q.set('estado', estado);
  if (!rtl) q.set('direcao', 'ltr');
  const texto = q.toString();
  return `/ler/${id}${texto ? `?${texto}` : ''}`;
}
const TOTAL_PAGINAS_CBZ = 150;

const DEMO = ['Trecho de demonstração: aqui aparece o texto da obra, na fonte, no espaçamento e no tema que você escolheu.'];

function Painel({ cbz, rtl, id }: { cbz: boolean; rtl: boolean; id: string }) {
  return (
    <section aria-labelledby="t-aa" className="space-y-4 rounded-md border border-borda bg-superficie p-4">
      <h2 id="t-aa" className="text-xl font-semibold">Aparência</h2>
      <div className="space-y-2"><p className="font-semibold">Tema</p><SeletorDeTema /></div>
      {cbz ? (
        <div className="space-y-2">
          <p className="font-semibold">Direção de leitura (vale só para esta obra)</p>
          <div className="flex flex-wrap gap-2">
            <Botao href={aqui(id, true, 'painel')} variante={rtl ? 'primario' : 'secundario'}>Direita para a esquerda</Botao>
            <Botao href={aqui(id, false, 'painel')} variante={rtl ? 'secundario' : 'primario'}>Esquerda para a direita</Botao>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-2"><p className="font-semibold">Tamanho da fonte</p><div className="flex gap-2"><BotaoInerte>A−</BotaoInerte><BotaoInerte>A+</BotaoInerte></div></div>
          <div className="space-y-2"><p className="font-semibold">Espaçamento</p><div className="flex flex-wrap gap-2"><BotaoInerte>Compacto</BotaoInerte><BotaoInerte>Normal</BotaoInerte><BotaoInerte>Amplo</BotaoInerte></div></div>
        </>
      )}
      <Botao href={aqui(id, rtl)} variante="secundario">Fechar o painel</Botao>
    </section>
  );
}

function Corpo({ obra, estado, rtl }: { obra: Obra; estado: string; rtl: boolean }) {
  const cbz = obra.tipo === 'CBZ';
  const progresso = obra.progresso;
  const pagina = Math.max(1, Math.round((TOTAL_PAGINAS_CBZ * progresso) / 100));
  const aqui_ = (e?: string) => aqui(obra.id, rtl, e);
  if (estado === 'carregando') {
    return (
      <div role="status" aria-busy="true" className="mx-auto w-full max-w-xs space-y-4 py-6 text-center">
        <Capa obra={obra} className="mx-auto w-40" />
        <p className="font-semibold">Abrindo “{obra.titulo}”…</p>
        <Progresso valor={40} rotulo="Abrindo a obra: 40%" />
      </div>
    );
  }
  if (estado === 'nao-abriu') {
    return (
      <Erro
        titulo={`Não foi possível abrir “${obra.titulo}”`}
        texto="O arquivo pode estar corrompido, ou a conexão caiu. Tente de novo; se continuar, volte à obra ou abra a Ajuda."
        acoes={<><Botao href={aqui_()}>Tentar de novo</Botao><Botao href={`/obra/${obra.id}`} variante="secundario">Voltar à obra</Botao><Botao href="/ajuda?de=leitor" variante="secundario">Abrir a Ajuda</Botao></>}
      />
    );
  }
  if (estado === 'fim') {
    return (
      <section aria-labelledby="t-fim" className="space-y-3 rounded-md border border-borda bg-superficie p-6 text-center">
        <h2 id="t-fim" className="text-2xl font-bold">Você chegou ao fim de “{obra.titulo}”</h2>
        <p className="text-texto-suave">Marque como lido e veja o que ler depois.</p>
        <div className="flex flex-wrap justify-center gap-2"><BotaoInerte>Marcar como lido</BotaoInerte><Botao href="/recomendacoes">Ver recomendações</Botao><Botao href={`/obra/${obra.id}`} variante="secundario">Voltar à obra</Botao></div>
      </section>
    );
  }
  const miolo = (
    <>
      {estado === 'outro-aparelho' ? (
        <Aviso>
          <p className="font-semibold">Você estava na pág. {cbz ? '41' : '188'} no outro aparelho</p>
          <p>Quer ir para lá? Você pode voltar a esta posição depois.</p>
          <div className="flex flex-wrap gap-2"><Botao href={aqui_()}>Ir para a pág. {cbz ? '41' : '188'}</Botao><Botao href={aqui_()} variante="secundario">Ficar aqui</Botao></div>
        </Aviso>
      ) : null}
      {estado === 'painel' ? <Painel cbz={cbz} rtl={rtl} id={obra.id} /> : null}
      {cbz ? (
        <div className="space-y-3">
          {estado === 'pagina-nao-baixa' ? (
            <Erro titulo={`A página ${pagina} não carregou`} texto="O resto da obra continua aberto. Tente de novo só nesta página." acoes={<Botao href={aqui_()}>{`Tentar de novo a página ${pagina}`}</Botao>} />
          ) : (
            <div aria-label={`Página ${pagina} de ${TOTAL_PAGINAS_CBZ}`} role="img" className="mx-auto flex aspect-[2/3] w-full max-w-sm items-center justify-center rounded-md border border-borda bg-bloco text-2xl font-bold text-texto-suave">Página {pagina}</div>
          )}
          <p className="text-center text-sm text-texto-suave">Leitura da {rtl ? 'direita para a esquerda' : 'esquerda para a direita'}: toque no lado {rtl ? 'esquerdo' : 'direito'} para avançar.</p>
          <div className="flex gap-2" dir="ltr">
            {(rtl ? [['Próxima página', aqui_('fim')], ['Página anterior', aqui_()]] : [['Página anterior', aqui_()], ['Próxima página', aqui_('fim')]]).map(([r, h]) => (
              <div key={r} className="flex-1"><Botao href={h} variante="secundario">{r}</Botao></div>
            ))}
          </div>
        </div>
      ) : (
        <article className="space-y-4 text-lg leading-relaxed">
          <h2 className="text-xl font-bold">{obra.posicao}</h2>
          {(TRECHOS[obra.id] ?? DEMO).map((t) => <p key={t}>{t}</p>)}
          <div className="flex gap-2"><div className="flex-1"><Botao href={aqui_()} variante="secundario">Página anterior</Botao></div><div className="flex-1"><Botao href={aqui_('fim')} variante="secundario">Próxima página</Botao></div></div>
        </article>
      )}
    </>
  );
  return <div className="space-y-4">{miolo}<div className="space-y-1"><Progresso dir={cbz && rtl ? 'rtl' : 'ltr'} valor={progresso} rotulo={`${progresso}% lido`} /><p className="text-sm text-texto-suave">{cbz ? `Página ${pagina} de ${TOTAL_PAGINAS_CBZ}` : obra.posicao} · {progresso}%</p></div></div>;
}

export default async function Leitor({ params, searchParams }: PageProps<'/ler/[id]'>) {
  const [{ id }, q] = await Promise.all([params, searchParams]);
  const obra = obraPorId(id);
  if (!obra) notFound();
  const tela = obra.tipo === 'CBZ' ? 'leitorCbz' : 'leitorEpub';
  const estado = estadoDe(tela, q.estado);
  const rtl = q.direcao !== 'ltr';
  return (
    <>
      <Faixa tela={tela} estado={estado} caminho={`/ler/${obra.id}`} manter={{ direcao: rtl ? undefined : 'ltr' }} />
      {/* Sem a barra de navegação: o Leitor tem o "voltar" próprio, para a Obra. */}
      <header className="flex items-center justify-between gap-2 border-b border-borda px-4 py-1">
        <Voltar href={`/obra/${obra.id}`} rotulo="Obra" />
        <p className="min-w-0 flex-1 truncate text-center text-sm font-semibold">{obra.titulo}</p>
        <Botao href={aqui(obra.id, rtl, 'painel')} variante="secundario"><span aria-hidden="true">Aa</span><span className="sr-only">Aparência</span></Botao>
      </header>
      <main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-2xl flex-1 break-words px-4 py-6">
        <h1 className="sr-only">{obra.titulo}</h1>
        <Corpo obra={obra} estado={estado} rtl={rtl} />
      </main>
    </>
  );
}
