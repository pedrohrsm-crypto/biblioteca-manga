import type { Metadata } from 'next';
import { Botao, Carregando, Erro, GradeDeCapas, Pagina } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { DO_ACERVO } from '@/components/previa/dados';
import { estadoDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Acervo' };

export default async function Acervo({ searchParams }: PageProps<'/acervo'>) {
  const estado = estadoDe('acervo', (await searchParams).estado);
  return (
    <>
      <Faixa tela="acervo" estado={estado} />
      <Pagina>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Acervo</h1>
          <p className="text-texto-suave">Obras de domínio público, para ler agora, sem enviar nada.</p>
          {estado === 'carregando' ? <Carregando rotulo="Carregando o acervo…" /> : null}
          {estado === 'erro' ? (
            <Erro titulo="Não foi possível carregar o acervo" texto="Confira a conexão e tente de novo. A sua estante continua disponível." acoes={<><Botao href="/acervo">Tentar de novo</Botao><Botao href="/estante" variante="secundario">Ir para a Estante</Botao></>} />
          ) : null}
          {estado === 'normal' ? <GradeDeCapas obras={DO_ACERVO} href={(o) => `/obra/${o.id}?de=acervo`} /> : null}
        </div>
      </Pagina>
    </>
  );
}
