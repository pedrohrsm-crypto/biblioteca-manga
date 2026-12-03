// Blocos do wireframe em cinza. Alvo de toque mínimo de 2,75 rem (44 px a 100%; cresce com a fonte).
import type { ReactNode } from 'react';
import Link from 'next/link';
import { COTA_MB, MB, ROTULO_STATUS, type Obra } from './dados';

const ALVO = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-4 text-center font-semibold';
const VARIANTES = {
  primario: 'bg-primaria text-texto-na-primaria',
  secundario: 'border border-borda text-texto',
  perigo: 'border border-erro text-erro',
} as const;

export function Botao({ href, children, variante = 'primario' }: { href: string; children: ReactNode; variante?: keyof typeof VARIANTES }) {
  return <Link href={href} className={`${ALVO} ${VARIANTES[variante]}`}>{children}</Link>;
}

/** Botão que não faz nada na prévia: marca onde haverá ação real. */
export function BotaoInerte({ children, variante = 'secundario' }: { children: ReactNode; variante?: keyof typeof VARIANTES }) {
  return <button type="button" className={`${ALVO} ${VARIANTES[variante]}`}>{children}</button>;
}

export function Voltar({ href, rotulo = 'Voltar' }: { href: string; rotulo?: string }) {
  return <Link href={href} className="inline-flex min-h-11 min-w-11 items-center gap-1 font-semibold underline underline-offset-4"><span aria-hidden="true">←</span> {rotulo}</Link>;
}

/** Conteúdo principal de toda tela: alvo do "Pular para o conteúdo". */
export function Pagina({ children, largura = 'max-w-3xl' }: { children: ReactNode; largura?: string }) {
  return <main id="conteudo" tabIndex={-1} className={`mx-auto w-full flex-1 break-words px-4 py-6 pb-24 md:pb-8 ${largura}`}>{children}</main>;
}

export function Capa({ obra, className = '' }: { obra: Pick<Obra, 'tipo' | 'titulo'>; className?: string }) {
  return (
    <div aria-hidden="true" className={`flex aspect-[2/3] items-end justify-start rounded-md border border-borda bg-bloco p-2 text-xs font-semibold text-texto-suave ${className}`}>
      {obra.tipo}
    </div>
  );
}

export function Progresso({ valor, rotulo, className = '', dir }: { valor: number; rotulo: string; className?: string; dir?: 'rtl' | 'ltr' }) {
  return (
    <div dir={dir} role="progressbar" aria-label={rotulo} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valor} className={`h-3 w-full overflow-hidden rounded-full border border-borda bg-bloco ${className}`}>
      <div className="h-full bg-bloco-forte" style={{ width: `${valor}%` }} />
    </div>
  );
}

export function BarraDeUso({ usadoMb, extraMb = 0 }: { usadoMb: number; extraMb?: number }) {
  const total = usadoMb + extraMb;
  const sobra = Math.max(COTA_MB - usadoMb, 0);
  return (
    <section aria-labelledby="t-uso" className="space-y-2 rounded-md border border-borda bg-superficie p-4">
      <h2 id="t-uso" className="font-semibold">Espaço usado</h2>
      <Progresso valor={Math.min(Math.round((total / COTA_MB) * 100), 100)} rotulo={`${MB(usadoMb)} de ${MB(COTA_MB)} usados`} />
      <p className="text-sm text-texto-suave">{MB(usadoMb)} de {MB(COTA_MB)} · sobram {MB(sobra)}</p>
    </section>
  );
}

export function CartaoObra({ obra, href }: { obra: Obra; href: string }) {
  return (
    <li>
      <Link href={href} className="flex min-h-11 gap-3 rounded-md border border-borda p-3">
        <Capa obra={obra} className="w-16 shrink-0" />
        <span className="min-w-0 flex-1 space-y-1">
          <span className="block font-semibold">{obra.titulo}</span>
          <span className="block text-sm text-texto-suave">{obra.autor} · {obra.tipo} · {MB(obra.mb)}</span>
          <span className="block text-sm">{obra.origem === 'acervo' ? 'Acervo de domínio público' : ROTULO_STATUS[obra.status]}{obra.progresso > 0 && obra.progresso < 100 ? ` · ${obra.progresso}%` : ''}</span>
        </span>
      </Link>
    </li>
  );
}

export function GradeDeCapas({ obras, href }: { obras: Obra[]; href: (o: Obra) => string }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {obras.map((o) => (
        <li key={o.id}>
          <Link href={href(o)} className="block min-h-11 space-y-1">
            <Capa obra={o} />
            <span className="block font-semibold">{o.titulo}</span>
            <span className="block text-sm text-texto-suave">{o.autor}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Estado "carregando": esqueleto em cinza, anunciado uma vez por leitor de tela. */
export function Carregando({ rotulo, linhas = 3 }: { rotulo: string; linhas?: number }) {
  return (
    <div role="status" aria-busy="true" className="space-y-3">
      <p className="font-semibold">{rotulo}</p>
      <div aria-hidden="true" className="space-y-3">
        {Array.from({ length: linhas }, (_, i) => (
          <div key={i} className="flex gap-3 motion-safe:animate-pulse">
            <div className="aspect-[2/3] w-16 shrink-0 rounded-md bg-bloco" />
            <div className="flex-1 space-y-2 py-1"><div className="h-4 w-3/4 rounded bg-bloco" /><div className="h-4 w-1/2 rounded bg-bloco" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Estado de erro: diz o que houve e o que fazer; nunca é mostrado como "vazio". */
export function Erro({ titulo, texto, acoes }: { titulo: string; texto: string; acoes: ReactNode }) {
  return (
    <div role="alert" className="space-y-3 rounded-md border border-erro p-4">
      <p className="text-lg font-bold text-erro">{titulo}</p>
      <p>{texto}</p>
      <div className="flex flex-wrap gap-2">{acoes}</div>
    </div>
  );
}

export function Vazio({ titulo, texto, acoes }: { titulo: string; texto: string; acoes?: ReactNode }) {
  return (
    <div className="space-y-3 rounded-md border border-dashed border-borda bg-superficie p-6 text-center">
      <p className="text-lg font-bold">{titulo}</p>
      <p className="text-texto-suave">{texto}</p>
      {acoes ? <div className="flex flex-wrap justify-center gap-2">{acoes}</div> : null}
    </div>
  );
}

export function Aviso({ children, tipo = 'info' }: { children: ReactNode; tipo?: 'info' | 'erro' | 'sucesso' }) {
  const cor = tipo === 'erro' ? 'border-erro' : tipo === 'sucesso' ? 'border-sucesso' : 'border-borda';
  return <div role={tipo === 'erro' ? 'alert' : 'status'} className={`space-y-2 rounded-md border bg-superficie p-4 ${cor}`}>{children}</div>;
}
