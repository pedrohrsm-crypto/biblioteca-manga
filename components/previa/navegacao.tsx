'use client';
// Os mesmos 4 destinos no celular (barra inferior) e no computador (topo). Some no Leitor, que
// tem "voltar" próprio: o Leitor não usa este componente.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ROTA_CONTA } from './telas';

const DESTINOS = [
  { rotulo: 'Estante', href: '/estante', casa: ['/estante', '/obra'] },
  { rotulo: 'Acervo', href: '/acervo', casa: ['/acervo'] },
  { rotulo: 'Enviar', href: '/enviar', casa: ['/enviar'] },
  { rotulo: 'Conta', href: ROTA_CONTA, casa: [ROTA_CONTA] },
];

export function Navegacao() {
  const caminho = usePathname();
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-fundo md:static md:order-first md:border-b md:border-t-0">
      <ul className="mx-auto grid max-w-3xl grid-cols-4 md:flex md:justify-end md:gap-2 md:px-4">
        {DESTINOS.map((d) => {
          const ativo = d.casa.some((c) => caminho === c || caminho.startsWith(`${c}/`));
          return (
            <li key={d.href} className="min-w-0">
              <Link
                href={d.href}
                aria-current={ativo ? 'page' : undefined}
                className="flex min-h-14 items-center justify-center px-1 text-sm font-semibold underline-offset-4 aria-[current=page]:border-t-4 aria-[current=page]:border-primaria aria-[current=page]:text-primaria md:min-h-11 md:px-4 md:text-base md:aria-[current=page]:border-t-0 md:aria-[current=page]:underline"
              >
                {d.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
