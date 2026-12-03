// Faixa de prévia: andaime do wireframe, não faz parte do produto. Mostra a tela, deixa o dono
// pular entre os estados (`?estado=`) e trocar o tema. Fechada por padrão, para a tela aparecer limpa.
import Link from 'next/link';
import { TELAS, type ChaveTela } from './telas';
import { SeletorDeTema } from './tema';

type Props = { tela: ChaveTela; estado?: string; caminho?: string; manter?: Record<string, string | undefined> };

export function Faixa({ tela, estado = 'normal', caminho, manter = {} }: Props) {
  const t = TELAS[tela];
  const base = caminho ?? t.rota;
  const atual = t.estados.find((e) => e.id === estado);
  const href = (id: string) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(manter)) if (v) q.set(k, v);
    if (id !== 'normal') q.set('estado', id);
    const s = q.toString();
    return s ? `${base}?${s}` : base;
  };
  return (
    <details className="border-b border-borda bg-superficie text-sm" data-faixa-previa>
      <summary className="flex min-h-11 cursor-pointer items-center px-4 font-semibold">
        Prévia · tela {t.n} de 13 · {t.nome}{t.estados.length > 0 ? ` · ${atual?.rotulo ?? 'Normal'}` : ''}
      </summary>
      <div className="mx-auto max-w-3xl space-y-3 px-4 pb-4">
        <p className="text-texto-suave">Wireframe em cinza, com dados fictícios fixos. Esta faixa não faz parte do produto.</p>
        {t.estados.length > 0 ? (
          <nav aria-label="Estados desta tela">
            <ul className="flex flex-wrap gap-2">
              {t.estados.map((e) => (
                <li key={e.id}>
                  <Link
                    href={href(e.id)}
                    aria-current={e.id === estado ? 'true' : undefined}
                    className="inline-flex min-h-11 min-w-11 items-center rounded-md border border-borda px-3 aria-[current=true]:border-primaria aria-[current=true]:bg-primaria aria-[current=true]:text-texto-na-primaria"
                  >
                    {e.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : (
          <p>Esta tela não tem estados além do normal.</p>
        )}
        {atual?.nota ? <p role="note" className="font-semibold">{atual.nota}</p> : null}
        <SeletorDeTema />
      </div>
    </details>
  );
}
