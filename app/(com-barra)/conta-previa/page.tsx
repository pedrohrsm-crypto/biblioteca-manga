import type { Metadata } from 'next';
import { Campo } from '@/components/campo';
import { Aviso, BarraDeUso, Botao, BotaoInerte, Pagina } from '@/components/previa/blocos';
import { EMAIL_FICTICIO, USADO_MB } from '@/components/previa/dados';
import { Faixa } from '@/components/previa/faixa';
import { FormularioSimulado } from '@/components/previa/formulario-simulado';
import { SeletorDeTema } from '@/components/previa/tema';
import { ROTA_CONTA, estadoDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Conta' };

// Wireframe da Conta (tela 10). Mora em /conta-previa até a frente de contas ligar a sessão: ver ROTA_CONTA.
export default async function Conta({ searchParams }: PageProps<'/conta-previa'>) {
  const q = await searchParams;
  const estado = estadoDe('conta', q.estado);
  const para = q.para === 'excluir' ? 'excluir' : 'exportar';
  return (
    <>
      <Faixa tela="conta" estado={estado} />
      <Pagina>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Conta</h1>

          {estado === 'reautenticacao' ? (
            <section aria-labelledby="t-reaut" className="space-y-3 rounded-md border border-borda bg-superficie p-4">
              <h2 id="t-reaut" className="text-xl font-semibold">Confirme a sua senha</h2>
              <p>{para === 'excluir' ? 'Para excluir a conta, digite a senha de novo. Isso apaga tudo e não pode ser desfeito.' : 'Para exportar a estante, digite a senha de novo. Isso protege os seus dados.'}</p>
              <FormularioSimulado destino={para === 'excluir' ? `${ROTA_CONTA}?estado=exclusao-pendente` : `${ROTA_CONTA}?estado=exportacao-pronta`} rotulo={para === 'excluir' ? 'Excluir a conta' : 'Confirmar e exportar'}>
                <Campo nome="senha-atual" rotulo="Senha" tipo="password" autoComplete="current-password" obrigatorio />
              </FormularioSimulado>
              <Botao href={ROTA_CONTA} variante="secundario">Cancelar</Botao>
            </section>
          ) : null}

          {estado === 'exportacao-pronta' ? (
            <Aviso tipo="sucesso">
              <p className="font-semibold">Sua exportação está pronta</p>
              <p>O arquivo estante.json tem os títulos, o status e a posição de cada obra. Os arquivos das obras não vão nele.</p>
              <BotaoInerte>Baixar estante.json</BotaoInerte>
            </Aviso>
          ) : null}

          {estado === 'exclusao-pendente' ? (
            <Aviso>
              <p className="font-semibold">Estamos excluindo a sua conta</p>
              <ol className="list-decimal space-y-1 pl-6">
                <li>Senha confirmada.</li>
                <li>Apagando os seus arquivos… em andamento.</li>
                <li>Apagando o seu acesso. Aguardando.</li>
              </ol>
              <p>Se algo falhar, tentamos de novo sozinhos, e você não precisa fazer nada. Pode fechar esta página; ao terminar, você vê a confirmação no Início.</p>
            </Aviso>
          ) : null}

          <section aria-labelledby="t-dados" className="space-y-2">
            <h2 id="t-dados" className="text-xl font-semibold">Seus dados</h2>
            <p>E-mail: {EMAIL_FICTICIO}</p>
          </section>
          <section aria-labelledby="t-pref" className="space-y-2">
            <h2 id="t-pref" className="text-xl font-semibold">Preferências de leitura</h2>
            <p className="text-texto-suave">O tema vale para todo o app. Fonte e espaçamento ficam no painel Aa do leitor.</p>
            <SeletorDeTema />
          </section>
          <BarraDeUso usadoMb={USADO_MB} />
          <section aria-labelledby="t-exp" className="space-y-2">
            <h2 id="t-exp" className="text-xl font-semibold">Exportar a estante</h2>
            <p>Baixe um arquivo com a sua estante antes de excluir a conta. Pedimos a senha de novo.</p>
            <Botao href={`${ROTA_CONTA}?estado=reautenticacao&para=exportar`} variante="secundario">Exportar a estante</Botao>
          </section>
          <section aria-labelledby="t-ajuda" className="space-y-2">
            <h2 id="t-ajuda" className="text-xl font-semibold">Ajuda e termos</h2>
            <div className="flex flex-wrap gap-2"><Botao href="/ajuda?de=conta" variante="secundario">Ajuda</Botao><Botao href="/termos?de=conta" variante="secundario">Termos e privacidade</Botao></div>
          </section>
          <section aria-labelledby="t-sair" className="space-y-2">
            <h2 id="t-sair" className="text-xl font-semibold">Sair e excluir</h2>
            <div className="flex flex-wrap gap-2"><Botao href="/" variante="secundario">Sair</Botao><Botao href={`${ROTA_CONTA}?estado=reautenticacao&para=excluir`} variante="perigo">Excluir a conta</Botao></div>
          </section>
        </div>
      </Pagina>
    </>
  );
}
