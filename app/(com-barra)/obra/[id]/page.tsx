import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Botao, BotaoInerte, Capa, Carregando, Erro, Pagina, Progresso, Voltar, Aviso } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { MB, ROTULO_STATUS, obraPorId } from '@/components/previa/dados';
import { estadoDe, origemDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Obra' };

export default async function Obra({ params, searchParams }: PageProps<'/obra/[id]'>) {
  const [{ id }, q] = await Promise.all([params, searchParams]);
  // Obra que não é da conta (ou não existe): 404, nunca 403 (mapa de acesso, FIDELIDADE.md §1).
  const obra = obraPorId(id);
  if (!obra) notFound();
  const estado = estadoDe('obra', q.estado);
  const de = typeof q.de === 'string' ? q.de : undefined;
  const doAcervo = obra.origem === 'acervo';
  const volta = origemDe(de, doAcervo ? '/acervo' : '/estante');
  const rotuloVolta = volta === '/acervo' ? 'Acervo' : volta === '/recomendacoes' ? 'Recomendações' : 'Estante';
  const comecou = obra.progresso > 0;
  return (
    <>
      <Faixa tela="obra" estado={estado} caminho={`/obra/${obra.id}`} manter={{ de }} />
      <Pagina>
        <Voltar href={volta} rotulo={rotuloVolta} />
        <div className="space-y-5 py-4">
          {estado === 'carregando' ? <Carregando rotulo="Abrindo a obra…" linhas={1} /> : null}
          {estado === 'erro' ? (
            <Erro titulo="Não foi possível abrir esta obra" texto="O arquivo está salvo. Confira a conexão e tente de novo; se continuar, abra a Ajuda." acoes={<><Botao href={`/obra/${obra.id}`}>Tentar de novo</Botao><Botao href="/ajuda?de=estante" variante="secundario">Abrir a Ajuda</Botao></>} />
          ) : null}
          {estado !== 'carregando' && estado !== 'erro' ? (
            <>
              <div className="flex gap-4">
                <Capa obra={obra} className="w-24 shrink-0" />
                <div className="min-w-0 space-y-1">
                  <h1 className="text-xl font-bold">{obra.titulo}</h1>
                  <p className="text-texto-suave">{obra.autor}</p>
                  <p className="text-sm">{obra.tipo} · {MB(obra.mb)} · {doAcervo ? 'Acervo de domínio público' : 'Enviada por você'}</p>
                  <p className="text-sm font-semibold">{comecou ? (obra.progresso === 100 ? 'Lido' : ROTULO_STATUS.lendo) : 'Quero ler'}</p>
                </div>
              </div>
              {comecou ? <Progresso valor={obra.progresso} rotulo={`${obra.progresso}% lido`} /> : null}
              {comecou ? <p className="text-sm text-texto-suave">Parou em: {obra.posicao}</p> : null}
              <div className="flex flex-wrap gap-2">
                <Botao href={`/ler/${obra.id}`}>{comecou && obra.progresso < 100 ? 'Continuar lendo' : 'Começar a ler'}</Botao>
                {comecou ? <Botao href={`/obra/${obra.id}?estado=confirmar-recomecar${de ? `&de=${de}` : ''}`} variante="secundario">Recomeçar</Botao> : null}
                <Botao href={`/obra/${obra.id}?estado=confirmar-excluir${de ? `&de=${de}` : ''}`} variante="perigo">{doAcervo ? 'Remover da estante' : 'Excluir'}</Botao>
              </div>
              {estado === 'confirmar-recomecar' ? (
                <Aviso tipo="erro">
                  <p className="font-semibold">Recomeçar “{obra.titulo}”?</p>
                  <p>A sua posição atual ({obra.posicao}) será apagada e a leitura volta ao início. Isso não pode ser desfeito.</p>
                  <div className="flex flex-wrap gap-2"><Botao href={`/ler/${obra.id}`}>Sim, recomeçar</Botao><Botao href={`/obra/${obra.id}`} variante="secundario">Cancelar</Botao></div>
                </Aviso>
              ) : null}
              {estado === 'confirmar-excluir' ? (
                <Aviso tipo="erro">
                  <p className="font-semibold">{doAcervo ? `Remover “${obra.titulo}” da estante?` : `Excluir “${obra.titulo}”?`}</p>
                  <p>{doAcervo ? 'A obra continua no acervo, e você pode começá-la de novo. A sua posição de leitura será apagada.' : `O arquivo e a sua posição de leitura serão apagados, e ${MB(obra.mb)} voltam para o seu espaço. Isso não pode ser desfeito.`}</p>
                  <div className="flex flex-wrap gap-2"><Botao href="/estante?estado=vazia" variante="perigo">{doAcervo ? 'Sim, remover' : 'Sim, excluir'}</Botao><Botao href={`/obra/${obra.id}`} variante="secundario">Cancelar</Botao></div>
                </Aviso>
              ) : null}
              <BotaoInerte>Marcar como lido</BotaoInerte>
            </>
          ) : null}
        </div>
      </Pagina>
    </>
  );
}
