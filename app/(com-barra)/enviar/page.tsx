import type { Metadata } from 'next';
import { Aviso, BarraDeUso, Botao, Erro, Pagina, Progresso } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { COTA_MB, MB, RECEM_ENVIADA, USADO_MB } from '@/components/previa/dados';
import { estadoDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Enviar' };

const SOBRA = COTA_MB - USADO_MB;

// Wireframe do envio. "Escolher arquivo" abre o seletor do sistema e o envio começa sozinho: na prévia,
// o botão leva direto ao fim (Pronto), porque o seletor e a barra de envio não custam toque ao leitor.
export default async function Enviar({ searchParams }: PageProps<'/enviar'>) {
  const estado = estadoDe('enviar', (await searchParams).estado);
  const escolher = <Botao href="/enviar?estado=pronto">Escolher arquivo</Botao>;
  return (
    <>
      <Faixa tela="enviar" estado={estado} />
      <Pagina>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold">Enviar</h1>
          <BarraDeUso usadoMb={estado === 'pronto' ? Math.round((USADO_MB + RECEM_ENVIADA.mb) * 10) / 10 : USADO_MB} />

          {estado === 'normal' ? (
            <section aria-labelledby="t-novo" className="space-y-3">
              <h2 id="t-novo" className="text-xl font-semibold">Enviar um livro ou mangá</h2>
              <p className="text-texto-suave">Aceitamos EPUB e CBZ, sem proteção de cópia (DRM). O envio começa assim que você escolhe o arquivo.</p>
              {escolher}
            </section>
          ) : null}

          {estado === 'sem-espaco' ? (
            <Aviso tipo="erro">
              <p className="font-semibold">Este arquivo não cabe no espaço que sobra</p>
              <p>O arquivo “Hokusai Manga, volume 3.cbz” tem 38 MB e sobram {MB(SOBRA)}. Exclua uma obra da estante para liberar espaço e escolha o arquivo de novo.</p>
              <div className="flex flex-wrap gap-2"><Botao href="/estante">Ir para a Estante</Botao><Botao href="/enviar" variante="secundario">Escolher outro arquivo</Botao></div>
            </Aviso>
          ) : null}

          {estado === 'maior-que-cota' ? (
            <Aviso tipo="erro">
              <p className="font-semibold">Este arquivo não cabe na demonstração</p>
              <p>O arquivo “Atlas completo.cbz” tem 62 MB, mais que os {MB(COTA_MB)} de cada conta. Escolha um arquivo menor.</p>
              <div className="flex flex-wrap gap-2"><Botao href="/enviar">Escolher outro arquivo</Botao><Botao href="/ajuda?de=enviar#espaco" variante="secundario">Abrir a Ajuda</Botao></div>
            </Aviso>
          ) : null}

          {estado === 'enviando' ? (
            <section aria-labelledby="t-env" className="space-y-3" role="status">
              <h2 id="t-env" className="text-xl font-semibold">Enviando “Hokusai Manga, volume 3.cbz”</h2>
              <Progresso valor={64} rotulo="Envio em 64%" />
              <p>Enviando… 64%. Pode usar outras telas do app; não feche a janela até terminar.</p>
              <Botao href="/enviar" variante="secundario">Cancelar o envio</Botao>
            </section>
          ) : null}

          {estado === 'falhou' ? (
            <Erro titulo="O envio parou" texto="A conexão caiu antes de terminar. O arquivo ainda não está na sua estante. Confira a rede e toque em Tentar de novo." acoes={<><Botao href="/enviar?estado=enviando">Tentar de novo</Botao><Botao href="/enviar" variante="secundario">Cancelar</Botao></>} />
          ) : null}

          {estado === 'recusado' ? (
            <Erro
              titulo="O servidor recusou este arquivo"
              texto="O arquivo tem proteção de cópia (DRM), e o app só abre arquivos sem DRM. Ele não ocupou o seu espaço. Veja na Ajuda de onde vêm arquivos que abrem."
              acoes={<><Botao href="/ajuda?de=enviar#drm-fonte">Ver na Ajuda</Botao><Botao href="/enviar" variante="secundario">Escolher outro arquivo</Botao></>}
            />
          ) : null}

          {estado === 'pronto' ? (
            <Aviso tipo="sucesso">
              <p className="text-lg font-bold text-sucesso">Pronto! A obra está na sua estante</p>
              <p>“Os Sertões.epub” ({MB(RECEM_ENVIADA.mb)}) foi enviado e validado, e já aparece no espaço usado.</p>
              <div className="flex flex-wrap gap-2"><Botao href={`/ler/${RECEM_ENVIADA.id}`}>Ler agora</Botao><Botao href={`/obra/${RECEM_ENVIADA.id}?de=estante`} variante="secundario">Ver a obra</Botao></div>
            </Aviso>
          ) : null}

          <section aria-labelledby="t-priv" className="space-y-2">
            <h2 id="t-priv" className="text-xl font-semibold">Privacidade em 3 linhas</h2>
            <ul className="list-disc space-y-1 pl-6">
              <li>Só você vê os seus arquivos.</li>
              <li>Nada é compartilhado com outras contas.</li>
              <li>Ao apagar a conta, tudo é apagado.</li>
            </ul>
            <Botao href="/termos?de=enviar" variante="secundario">Termos e privacidade</Botao>
          </section>
        </div>
      </Pagina>
    </>
  );
}
