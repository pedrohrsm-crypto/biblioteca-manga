import type { Metadata } from 'next';
import Link from 'next/link';
import { Botao, Capa, Carregando, Pagina, Vazio } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { DO_ACERVO, obraPorId } from '@/components/previa/dados';
import { estadoDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Recomendações' };

const COM_MOTIVO = [
  { id: 'a1', motivo: 'Porque você leu Dom Casmurro, de Machado de Assis' },
  { id: 'a3', motivo: 'Porque você gosta de romances brasileiros do século 19' },
  { id: 'a5', motivo: 'Porque você está lendo Hokusai Manga, volume 1' },
];

export default async function Recomendacoes({ searchParams }: PageProps<'/recomendacoes'>) {
  const estado = estadoDe('recomendacoes', (await searchParams).estado);
  const itens = estado === 'sem-historico' ? DO_ACERVO.slice(0, 3).map((o) => ({ id: o.id, motivo: 'Para começar: está no acervo e abre na hora' })) : COM_MOTIVO;
  return (
    <>
      <Faixa tela="recomendacoes" estado={estado} />
      <Pagina>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Recomendações</h1>
          {estado === 'carregando' ? <Carregando rotulo="Buscando recomendações…" /> : null}
          {estado === 'tudo-lido' ? (
            <Vazio titulo="Você leu todo o acervo" texto="Não há mais obras para recomendar por enquanto. Envie os seus próprios arquivos para continuar lendo." acoes={<><Botao href="/enviar">Enviar um arquivo</Botao><Botao href="/estante" variante="secundario">Ir para a Estante</Botao></>} />
          ) : null}
          {estado === 'normal' || estado === 'sem-historico' ? (
            <>
              <p className="text-texto-suave">{estado === 'sem-historico' ? 'Você ainda não leu nada. Estas obras do acervo são um bom começo.' : 'Cada recomendação diz o motivo. Só aparecem obras que você já pode abrir.'}</p>
              <ul className="space-y-3">
                {itens.map(({ id, motivo }) => {
                  const o = obraPorId(id)!;
                  return (
                    <li key={id}>
                      <Link href={`/obra/${id}?de=recomendacoes`} className="flex min-h-11 gap-3 rounded-md border border-borda p-3">
                        <Capa obra={o} className="w-16 shrink-0" />
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="block font-semibold">{o.titulo}</span>
                          <span className="block text-sm text-texto-suave">{o.autor}</span>
                          <span className="block text-sm">{motivo}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </div>
      </Pagina>
    </>
  );
}
