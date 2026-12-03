import { Botao, Pagina } from '@/components/previa/blocos';
import { Faixa } from '@/components/previa/faixa';

// Rota inválida e obra de outra conta caem aqui: a mesma resposta (404, nunca 403), sem dizer qual.
// O leitor volta para a Estante; o visitante, para o Início (o wireframe mostra os dois).
export default function NaoEncontrado() {
  return (
    <>
      <Faixa tela="naoEncontrado" />
      <Pagina largura="max-w-md">
        <div className="space-y-4 py-8">
          <h1 className="text-3xl font-bold">Página não encontrada</h1>
          <p>Este endereço não existe, ou a obra não está na sua conta. Confira o endereço ou volte ao começo.</p>
          <div className="flex flex-wrap gap-2">
            <Botao href="/estante">Ir para a Estante</Botao>
            <Botao href="/" variante="secundario">Ir para o Início</Botao>
          </div>
        </div>
      </Pagina>
    </>
  );
}
