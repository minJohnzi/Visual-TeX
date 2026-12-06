import { describe, expect, it } from 'vitest';
import { renderSymbolPreviewHtml } from '../core/latex/katexCompiler';
import { CLASSIC_FORMULAS, CORE_PINNED_SYMBOLS, PALETTE_CATEGORIES } from './symbols';

describe('symbols catalog & classics', () => {
  it('restores 150+ bilingual symbols across 6 categories and compiles every preview in KaTeX', () => {
    const allSymbols = PALETTE_CATEGORIES.flatMap((c) => c.symbols);
    expect(PALETTE_CATEGORIES).toHaveLength(6);
    expect(allSymbols.length).toBeGreaterThanOrEqual(185);

    for (const sym of allSymbols) {
      expect(sym.id).toBeTruthy();
      expect(sym.label.trim().length).toBeGreaterThan(0);
      expect(sym.labelZh?.trim().length).toBeGreaterThan(0);
      expect(sym.labelEn?.trim().length).toBeGreaterThan(0);
      expect(sym.latex.length).toBeGreaterThan(0);

      const previewHtml = renderSymbolPreviewHtml(sym.previewLatex ?? sym.latex);
      expect(previewHtml, `Symbol ${sym.id} failed KaTeX preview`).toContain('katex');
      expect(previewHtml, `Symbol ${sym.id} emitted katex-error`).not.toContain('katex-error');
    }
  });

  it('exposes Symbolab-style pinned core symbols and full-slot placeholders on multi-arg templates', () => {
    expect(CORE_PINNED_SYMBOLS).toHaveLength(17);
    for (const sym of CORE_PINNED_SYMBOLS) {
      const previewHtml = renderSymbolPreviewHtml(sym.previewLatex ?? sym.latex);
      expect(previewHtml, `Pinned ${sym.id} failed KaTeX preview`).toContain('katex');
      expect(previewHtml, `Pinned ${sym.id} emitted katex-error`).not.toContain('katex-error');
    }

    const allSymbols = PALETTE_CATEGORIES.flatMap((c) => c.symbols);
    const fullSlotIds = [
      'nth-root',
      'log10',
      'int-def',
      'sum',
      'prod',
      'deriv',
      'partial-deriv',
      'partial-second',
      'pmatrix-2x2',
      'bmatrix-2x2',
      'vmatrix-2x2',
      'cases',
    ];
    for (const id of fullSlotIds) {
      const found = allSymbols.find((s) => s.id === id);
      expect(found, `Missing symbol ${id}`).toBeDefined();
      expect(found?.latex, `Symbol ${id} should contain \\placeholder{}`).toContain(
        '\\placeholder{}'
      );
    }
  });

  it('includes single, double, and triple prime symbols in pinned bar, calculus, and accents with clean KaTeX rendering', async () => {
    const corePrime = CORE_PINNED_SYMBOLS.find((s) => s.id === 'core-prime');
    expect(corePrime).toBeDefined();
    expect(corePrime?.latex).toBe('^{\\prime}');
    expect(corePrime?.wrapLatex).toBe('{${SEL}}^{\\prime}');

    const primeExpectations = [
      { id: 'prime-single', latex: '^{\\prime}', wrapLatex: '{${SEL}}^{\\prime}' },
      { id: 'prime-double', latex: '^{\\prime\\prime}', wrapLatex: '{${SEL}}^{\\prime\\prime}' },
      {
        id: 'prime-triple',
        latex: '^{\\prime\\prime\\prime}',
        wrapLatex: '{${SEL}}^{\\prime\\prime\\prime}',
      },
    ];

    for (const categoryId of ['calculus', 'accents'] as const) {
      const category = PALETTE_CATEGORIES.find((c) => c.id === categoryId);
      expect(category).toBeDefined();
      const first14Ids = category!.symbols.slice(0, 14).map((s) => s.id);

      for (const expected of primeExpectations) {
        expect(first14Ids, `${expected.id} should be visible in first 14 of ${categoryId}`).toContain(
          expected.id
        );
        const sym = category!.symbols.find((s) => s.id === expected.id);
        expect(sym?.latex).toBe(expected.latex);
        expect(sym?.wrapLatex).toBe(expected.wrapLatex);

        // Compile raw superscript prime, variable + prime, and wrapped expression in KaTeX
        for (const expr of [
          expected.latex,
          `x${expected.latex}`,
          expected.wrapLatex.replace('${SEL}', 'u+v'),
        ]) {
          const html = renderSymbolPreviewHtml(expr);
          expect(html, `Expression ${expr} failed KaTeX`).toContain('katex');
          expect(html, `Expression ${expr} emitted katex-error`).not.toContain('katex-error');
        }
      }
    }

    const { getCommandCompletionsAtCursor } = await import('../core/latex/shortcuts');
    const completion = getCommandCompletionsAtCursor('x\\pr', 4);
    expect(completion?.items.some((item) => item.cmd === '\\prime' && item.insert === '^{\\prime}')).toBe(
      true
    );
  });

  it('includes energyMomentum and compiles all classic formulas cleanly', () => {
    expect(CLASSIC_FORMULAS.length).toBe(11);
    expect(CLASSIC_FORMULAS.some((c) => c.id === 'energyMomentum')).toBe(true);

    for (const formula of CLASSIC_FORMULAS) {
      const html = renderSymbolPreviewHtml(formula.latex);
      expect(html, `Classic ${formula.id} failed KaTeX`).toContain('katex');
      expect(html, `Classic ${formula.id} emitted katex-error`).not.toContain('katex-error');
    }
  });
});
