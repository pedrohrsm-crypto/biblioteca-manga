import type { Metadata } from 'next';
import { Campo } from '@/components/campo';
import { Aviso, Botao, Pagina, Voltar } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';
import { FormularioSimulado } from '@/components/previa/formulario-simulado';
import { obraPorId } from '@/components/previa/dados';
import { estadoDe } from '@/components/previa/telas';

export const metadata: Metadata = { title: 'Entrar' };

// Wireframe. O comportamento real (Supabase Auth, convite, recuperação) é da frente de contas (risco #4).
export default async function Entrar({ searchParams }: PageProps<'/entrar'>) {
  const q = await searchParams;
  const estado = estadoDe('entrar', q.estado);
  const obra = typeof q.obra === 'string' ? obraPorId(q.obra) : undefined;
  const destino = obra ? `/obra/${obra.id}?de=acervo` : estado === 'sessao-expirada' ? '/ler/o1' : '/estante';
  const comObra = obra ? `&obra=${obra.id}` : '';
  return (
    <>
      <Faixa tela="entrar" estado={estado} manter={{ obra: obra?.id }} />
      <Pagina largura="max-w-md">
        <Voltar href="/" rotulo="Início" />
        <div className="space-y-6 py-4">
          {estado === 'recuperar' || estado === 'recuperar-enviado' ? (
            <>
              <h1 className="text-3xl font-bold">Recuperar a senha</h1>
              {estado === 'recuperar-enviado' ? (
                <Aviso tipo="sucesso">
                  <p className="font-semibold">Verifique o seu e-mail</p>
                  <p>Se este e-mail tiver uma conta, enviamos um link para criar uma nova senha. A resposta é a mesma para qualquer e-mail, por segurança. Se não chegar em alguns minutos, olhe a caixa de spam.</p>
                </Aviso>
              ) : (
                <FormularioSimulado destino={`/entrar?estado=recuperar-enviado${comObra}`} rotulo="Enviar o link">
                  <Campo nome="email" rotulo="E-mail" tipo="email" autoComplete="email" obrigatorio />
                </FormularioSimulado>
              )}
              <Botao href={obra ? `/entrar?obra=${obra.id}` : '/entrar'} variante="secundario">Voltar para Entrar</Botao>
            </>
          ) : estado === 'criar-senha' ? (
            <>
              <h1 className="text-3xl font-bold">Criar a sua senha</h1>
              <p className="text-texto-suave">Você foi convidado. Escolha uma senha com pelo menos 10 caracteres para o primeiro acesso.</p>
              <FormularioSimulado destino="/estante?estado=boas-vindas" rotulo="Criar senha e entrar">
                <Campo nome="senha" rotulo="Nova senha (mínimo de 10 caracteres)" tipo="password" autoComplete="new-password" obrigatorio />
              </FormularioSimulado>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold">Entrar</h1>
              {obra ? <p>Entre para ler <strong>{obra.titulo}</strong>.</p> : null}
              {estado === 'sessao-expirada' ? (
                <Aviso><p className="font-semibold">Sua sessão expirou</p><p>Entre de novo: você volta para a mesma tela, no mesmo ponto (neste exemplo, o Leitor).</p></Aviso>
              ) : null}
              {estado === 'nao-convidado' ? (
                <Aviso tipo="erro">
                  <p className="font-semibold">Este e-mail não foi convidado</p>
                  <p>Esta demonstração tem 2 contas, abertas por convite. Veja a vitrine do acervo sem entrar, ou confira se digitou o e-mail do convite.</p>
                  <Botao href="/" variante="secundario">Ver a vitrine</Botao>
                </Aviso>
              ) : null}
              <FormularioSimulado destino={destino} rotulo="Entrar">
                <Campo nome="email" rotulo="E-mail" tipo="email" autoComplete="email" valor={estado === 'nao-convidado' ? 'visitante@exemplo.example' : undefined} obrigatorio />
                <Campo nome="senha" rotulo="Senha" tipo="password" autoComplete="current-password" obrigatorio erro={estado === 'senha-errada' ? 'Senha incorreta. Confira a senha e tente de novo, ou use "Esqueci a senha".' : undefined} />
              </FormularioSimulado>
              <p><Botao href={`/entrar?estado=recuperar${comObra}`} variante="secundario">Esqueci a senha</Botao></p>
            </>
          )}
        </div>
      </Pagina>
    </>
  );
}
