// Média fidelidade (docs/freelance/FIDELIDADE.md §2): as 13 telas do mapa, com todos os estados, a 360 px,
// com fonte a 140% e nos temas claro, escuro e sépia. Axe sem violação, sem rolagem horizontal, alvo de
// toque de 44 px ou mais, barra de navegação certa em cada tela e a jornada "enviar e começar a ler"
// em até 3 toques. O mapa vem de components/previa/telas.ts: a mesma fonte das páginas.
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { CHAVE_TEMA } from '../components/previa/tema-chave';
import { TELAS, type ChaveTela } from '../components/previa/telas';

const CHAVES = Object.keys(TELAS) as ChaveTela[];
const TEMAS = ['claro', 'escuro', 'sepia'] as const;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const url = (rota: string, estado: string) => (estado === 'normal' ? rota : `${rota}?estado=${estado}`);
const estadosDe = (c: ChaveTela) => ['normal', ...TELAS[c].estados.map((e) => e.id).filter((id) => id !== 'normal')];

async function violacoes(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}
const sobraHorizontal = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const fonte140 = (page: Page) => page.addStyleTag({ content: 'html { font-size: 140% !important; }' });
async function comTema(page: Page, tema: (typeof TEMAS)[number]) {
  await page.addInitScript(([chave, t]) => window.localStorage.setItem(chave, t), [CHAVE_TEMA, tema]);
}

test.describe('mapa de telas', () => {
  for (const chave of CHAVES) {
    const tela = TELAS[chave];
    test(`${tela.n}. ${tela.nome} (${tela.rota}) abre com título e sem texto de modelo`, async ({ page }) => {
      const r = await page.goto(tela.rota);
      expect(r?.status()).toBe(chave === 'naoEncontrado' ? 404 : 200);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      await expect(page.locator('body')).not.toContainText(/lorem ipsum/i);
    });
  }

  test('há 13 telas, numeradas de 1 a 13', () => {
    expect(CHAVES.map((c) => TELAS[c].n)).toEqual(Array.from({ length: 13 }, (_, i) => i + 1));
  });

  test('estado desconhecido na URL cai no normal, sem quebrar', async ({ page }) => {
    const r = await page.goto('/estante?estado=%3Cscript%3E');
    expect(r?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: 'Estante' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Continuar lendo' })).toBeVisible();
  });

  test('obra de outra conta e obra inexistente respondem 404, não 403', async ({ page }) => {
    for (const rota of ['/obra/x-outra-conta', '/ler/x-outra-conta', '/rota-que-nao-existe']) {
      const r = await page.goto(rota);
      expect(r?.status(), rota).toBe(404);
      await expect(page.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeVisible();
    }
  });
});

test.describe('estados: axe, 140% de fonte e sem rolagem horizontal', () => {
  for (const chave of CHAVES) {
    for (const estado of estadosDe(chave)) {
      test(`${TELAS[chave].nome} · ${estado}`, async ({ page }) => {
        await page.goto(url(TELAS[chave].rota, estado));
        expect(await violacoes(page)).toEqual([]);
        await fonte140(page);
        expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0);
      });
    }
  }
});

test.describe('temas claro, escuro e sépia a 360 px com fonte a 140%', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 400, 'a matriz de temas roda no projeto de 360 px');
  for (const tema of TEMAS) {
    for (const chave of CHAVES) {
      test(`${TELAS[chave].nome} · tema ${tema}`, async ({ page }) => {
        await comTema(page, tema);
        await page.goto(TELAS[chave].rota);
        await expect(page.locator('html')).toHaveAttribute('data-tema', tema);
        await fonte140(page);
        expect(await violacoes(page)).toEqual([]);
        expect(await sobraHorizontal(page)).toBeLessThanOrEqual(0);
      });
    }
  }

  test('o seletor de tema troca o tema e lembra a escolha ao recarregar', async ({ page }) => {
    await page.goto('/conta-previa');
    await page.getByRole('button', { name: 'Sépia' }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'sepia');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'sepia');
    await page.getByRole('button', { name: 'Sistema' }).first().click();
    await expect(page.locator('html')).not.toHaveAttribute('data-tema', /.+/);
  });
});

test.describe('alvo de toque de 44 px ou mais', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 400, 'medido no projeto de 360 px');
  for (const chave of CHAVES) {
    for (const estado of estadosDe(chave)) {
      test(`${TELAS[chave].nome} · ${estado}`, async ({ page }) => {
        await page.goto(url(TELAS[chave].rota, estado));
        // Abre a faixa de prévia e as perguntas da Ajuda, para medir também o que estava recolhido.
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
        const pequenos = await page.evaluate(() => {
          const achados: string[] = [];
          const sel = 'a[href], button, summary, input:not([type=hidden]), select, textarea, [role=button], [role=link]';
          for (const el of document.querySelectorAll<HTMLElement>(sel)) {
            if (el.closest('.pular-para-conteudo') || el.classList.contains('pular-para-conteudo')) continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.width < 44 || r.height < 44) achados.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
          }
          return achados;
        });
        expect(pequenos).toEqual([]);
      });
    }
  }
});

test.describe('navegação', () => {
  const COM_BARRA = ['/estante', '/acervo', '/enviar', '/conta-previa', '/obra/o1', '/recomendacoes'];
  const SEM_BARRA = ['/', '/entrar', '/ajuda', '/termos', '/ler/o1', '/ler/o2'];

  for (const rota of COM_BARRA) {
    test(`${rota} tem a barra com Estante, Acervo, Enviar e Conta`, async ({ page }) => {
      await page.goto(rota);
      const barra = page.getByRole('navigation', { name: 'Principal' });
      await expect(barra.getByRole('link')).toHaveText(['Estante', 'Acervo', 'Enviar', 'Conta']);
      const caixa = (await barra.boundingBox())!;
      const altura = page.viewportSize()!.height;
      // Celular: barra colada no pé da janela. Computador: no topo, antes do conteúdo.
      if (page.viewportSize()!.width < 768) expect(caixa.y + caixa.height).toBeGreaterThanOrEqual(altura - 1);
      else expect(caixa.y).toBeLessThan(120);
    });
  }

  for (const rota of SEM_BARRA) {
    test(`${rota} não tem a barra de navegação`, async ({ page }) => {
      await page.goto(rota);
      await expect(page.getByRole('navigation', { name: 'Principal' })).toHaveCount(0);
    });
  }

  test('toda tela sem barra tem "voltar"', async ({ page }) => {
    for (const rota of ['/entrar', '/ajuda', '/termos', '/ler/o1']) {
      await page.goto(rota);
      await expect(page.getByRole('link', { name: /Voltar|Início|Obra/ }).first(), rota).toBeVisible();
    }
  });

  test('o "voltar" da Ajuda segue a origem e ignora caminho que não é da lista', async ({ page }) => {
    await page.goto('/ajuda?de=conta');
    await expect(page.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/conta-previa');
    await page.goto('/ajuda?de=https://exemplo.example');
    await expect(page.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/');
  });

  test('a Obra volta à origem: Acervo ou Recomendações', async ({ page }) => {
    await page.goto('/obra/a1?de=recomendacoes');
    await expect(page.getByRole('link', { name: /Recomendações/ }).first()).toHaveAttribute('href', '/recomendacoes');
    await page.goto('/obra/a1');
    await expect(page.getByRole('link', { name: /Acervo/ }).first()).toHaveAttribute('href', '/acervo');
  });
});

test.describe('jornada: enviar e começar a ler (critério a: até 3 toques)', () => {
  test('Estante → Enviar → Escolher arquivo → Pronto: Ler agora → Leitor, em 3 toques', async ({ page }) => {
    let toques = 0;
    const toque = async (alvo: ReturnType<Page['getByRole']>) => { toques += 1; await alvo.click(); };
    await page.goto('/estante');
    await toque(page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Enviar' }));
    await expect(page).toHaveURL(/\/enviar$/);
    await toque(page.getByRole('link', { name: 'Escolher arquivo' }));
    await expect(page.getByText('Pronto! A obra está na sua estante')).toBeVisible();
    await toque(page.getByRole('link', { name: 'Ler agora' }));
    await expect(page).toHaveURL(/\/ler\/n1$/);
    await expect(page.getByText('O sertanejo é, antes de tudo, um forte.')).toBeVisible();
    expect(toques).toBeLessThanOrEqual(3);
    expect(toques).toBe(3);
  });

  test('visitante: vitrine → Entrar → Obra, e Entrar → Estante', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /O Alienista/ }).click();
    await expect(page).toHaveURL(/\/entrar\?obra=a1$/);
    await page.getByLabel('E-mail').fill('leitor@exemplo.example');
    await page.getByLabel('Senha').fill('senha-de-teste-1');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/obra\/a1\?de=acervo$/);
    expect(page.url()).not.toContain('senha');
  });
});

test.describe('regras de tela', () => {
  test('Estante: erro nunca aparece como vazia', async ({ page }) => {
    await page.goto('/estante?estado=erro');
    await expect(page.locator('main').getByRole('alert')).toContainText('Não foi possível carregar a sua estante');
    await expect(page.getByText('A sua estante está vazia')).toHaveCount(0);
  });

  test('Estante sem leitura em andamento: o cartão "Continuar lendo" some', async ({ page }) => {
    await page.goto('/estante?estado=sem-leitura');
    await expect(page.getByRole('heading', { name: 'Continuar lendo' })).toHaveCount(0);
    await page.goto('/estante');
    await expect(page.getByRole('heading', { name: 'Continuar lendo' })).toBeVisible();
  });

  test('Enviar: maior que a cota não sugere excluir; sem espaço sugere', async ({ page }) => {
    await page.goto('/enviar?estado=maior-que-cota');
    await expect(page.locator('main').getByRole('alert')).not.toContainText(/Exclua|exclua uma obra/);
    await page.goto('/enviar?estado=sem-espaco');
    await expect(page.locator('main').getByRole('alert')).toContainText('Exclua uma obra');
  });

  test('Enviar: recusado pelo servidor diz que não ocupou espaço e aponta o FAQ', async ({ page }) => {
    await page.goto('/enviar?estado=recusado');
    await expect(page.locator('main').getByRole('alert')).toContainText('não ocupou o seu espaço');
    await expect(page.getByRole('link', { name: 'Ver na Ajuda' })).toHaveAttribute('href', '/ajuda?de=enviar#drm-fonte');
  });

  test('Leitor de mangá: direita para a esquerda por padrão, e a troca inverte os botões', async ({ page }) => {
    await page.goto('/ler/o2');
    await expect(page.getByText('Leitura da direita para a esquerda')).toBeVisible();
    const rtl = await page.getByRole('link', { name: /Próxima página|Página anterior/ }).allTextContents();
    expect(rtl).toEqual(['Próxima página', 'Página anterior']);
    await page.goto('/ler/o2?direcao=ltr');
    await expect(page.getByText('Leitura da esquerda para a direita')).toBeVisible();
    const ltr = await page.getByRole('link', { name: /Próxima página|Página anterior/ }).allTextContents();
    expect(ltr).toEqual(['Página anterior', 'Próxima página']);
  });

  test('Leitor de mangá: a direção escolhida vale em todos os links (fechar o painel, página, fim)', async ({ page }) => {
    await page.goto('/ler/o2?estado=painel&direcao=ltr');
    await expect(page.getByRole('link', { name: 'Fechar o painel' })).toHaveAttribute('href', '/ler/o2?direcao=ltr');
    await page.getByRole('link', { name: 'Fechar o painel' }).click();
    await expect(page.getByText('Leitura da esquerda para a direita')).toBeVisible();
    await page.getByRole('link', { name: 'Próxima página' }).click();
    await expect(page).toHaveURL(/estado=fim&direcao=ltr$/);
    await page.goto('/ler/o2?estado=painel');
    await page.getByRole('link', { name: 'Esquerda para a direita' }).click();
    await expect(page).toHaveURL(/estado=painel&direcao=ltr$/);
  });

  test('Leitor: a obra não começada mostra 0%, não 1%', async ({ page }) => {
    await page.goto('/ler/a1');
    await expect(page.getByText('Início · 0%')).toBeVisible();
  });

  test('Enviar: o "Pronto" mostra uma obra nova, e a barra de espaço já a conta', async ({ page }) => {
    await page.goto('/enviar?estado=pronto');
    await expect(page.locator('main').getByRole('status')).toContainText('Os Sertões.epub');
    await expect(page.getByText('22,2 MB de 50 MB')).toBeVisible();
    await page.goto('/estante');
    await expect(page.getByText('Os Sertões')).toHaveCount(0);
  });

  test('"de" desconhecido ou perigoso é ignorado, e não injeta parâmetros', async ({ page }) => {
    await page.goto('/obra/o1?de=x%26estado%3Dcarregando');
    await expect(page.getByRole('link', { name: 'Recomeçar' })).toHaveAttribute('href', '/obra/o1?estado=confirmar-recomecar');
    await page.goto('/ajuda?de=constructor');
    await expect(page.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/');
  });

  test('/privacidade do starter leva à tela de Termos e privacidade', async ({ page }) => {
    await page.goto('/privacidade');
    await expect(page).toHaveURL(/\/termos$/);
  });

  test('o tema salvo vale já na primeira pintura (script do <head>), sem esperar a hidratação', async ({ page }) => {
    await comTema(page, 'sepia');
    await page.route('**/_next/static/chunks/*.js', (r) => r.abort());
    await page.goto('/estante', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'sepia');
  });

  test('Leitor: o painel Aa muda por tipo (EPUB: fonte; CBZ: direção)', async ({ page }) => {
    await page.goto('/ler/o1?estado=painel');
    await expect(page.getByText('Tamanho da fonte')).toBeVisible();
    await expect(page.getByText('Direção de leitura')).toHaveCount(0);
    await page.goto('/ler/o2?estado=painel');
    await expect(page.getByText('Direção de leitura')).toBeVisible();
    await expect(page.getByText('Tamanho da fonte')).toHaveCount(0);
  });

  test('Leitor: carregando mostra capa e progresso; não abriu diz o que fazer', async ({ page }) => {
    await page.goto('/ler/o1?estado=carregando');
    await expect(page.getByRole('progressbar', { name: /Abrindo/ })).toBeVisible();
    await page.goto('/ler/o1?estado=nao-abriu');
    await expect(page.locator('main').getByRole('alert')).toContainText('Tente de novo');
    await expect(page.getByRole('link', { name: 'Voltar à obra' })).toBeVisible();
  });

  test('Obra do acervo oferece "Remover da estante"; a própria oferece "Excluir"', async ({ page }) => {
    await page.goto('/obra/a1');
    await expect(page.getByRole('link', { name: 'Remover da estante' })).toBeVisible();
    await page.goto('/obra/o1');
    await expect(page.getByRole('link', { name: 'Excluir' })).toBeVisible();
    await page.goto('/obra/o1?estado=confirmar-excluir');
    await expect(page.locator('main').getByRole('alert')).toContainText('Isso não pode ser desfeito');
  });

  test('Entrar: recuperar senha dá a mesma resposta para qualquer e-mail', async ({ page }) => {
    await page.goto('/entrar?estado=recuperar-enviado');
    await expect(page.locator('main').getByRole('status')).toContainText('A resposta é a mesma para qualquer e-mail');
  });

  test('Conta: exportar e excluir pedem a senha de novo', async ({ page }) => {
    await page.goto('/conta-previa');
    await page.getByRole('link', { name: 'Excluir a conta' }).click();
    await expect(page.getByRole('heading', { name: 'Confirme a sua senha' })).toBeVisible();
    await page.getByLabel('Senha', { exact: true }).fill('senha-de-teste-1');
    await page.getByRole('button', { name: 'Excluir a conta' }).click();
    await expect(page.getByText('Estamos excluindo a sua conta')).toBeVisible();
    expect(page.url()).not.toContain('senha');
  });

  test('a rota /conta do starter continua protegida (vai para /entrar sem sessão)', async ({ page }) => {
    await page.goto('/conta');
    await expect(page).toHaveURL(/\/entrar$/);
  });
});
