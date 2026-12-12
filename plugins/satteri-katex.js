// @ts-check
import katex from 'katex';

const ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
};

/** @param {string} value */
const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (c) => ESCAPES[/** @type {keyof typeof ESCAPES} */ (c)] ?? c);

// The raw string returned to Sätteri is re-parsed as Markdown/MDX, where a
// backslash can act as an escape character. KaTeX embeds the original TeX
// source in a MathML <annotation>, so double every backslash to keep it
// intact through the re-parse.
/** @param {string} html */
const preserveBackslashes = (html) => html.replace(/\\/g, '\\\\');

/**
 * Sätteri MDAST plugin that renders math nodes with KaTeX at build time.
 *
 * Sätteri only parses `$…$` / `$$…$$` (with `features: { math: true }`); by
 * default it would emit the raw TeX source. This plugin replaces each math
 * node with KaTeX HTML. It must run as an MDAST plugin, not HAST: Astro's
 * Sätteri processor runs its syntax highlighter before user HAST plugins,
 * and display math is a `<pre><code>` there, so the highlighter would claim
 * it as a plaintext code block first.
 *
 * A malformed expression never fails the build: the source is left visible
 * in a red `katex-error` span (like `rehype-katex`) so the author spots it.
 *
 * @param {import('katex').KatexOptions & { errorColor?: string }} [options]
 *   KaTeX options, passed through except `displayMode` (derived from the
 *   syntax used), `throwOnError` (handled internally) and `output`
 *   (forced to `htmlAndMathml` for accessibility).
 */
export function satteriKatex(options = {}) {
  const { errorColor = '#cc0000', ...katexOptions } = options;

  /**
   * @param {string} tex
   * @param {boolean} displayMode
   */
  const render = (tex, displayMode) => {
    try {
      const rendered = katex.renderToString(tex, {
        ...katexOptions,
        displayMode,
        throwOnError: true,
        output: 'htmlAndMathml',
      });
      return { raw: preserveBackslashes(rendered), mdxExpressions: false };
    } catch (error) {
      // Backslashes in the attribute would survive the re-parse doubled
      // (unlike in text content), so encode them as a character reference.
      const title = escapeHtml(String(error)).replace(/\\/g, '&#92;');
      const span =
        `<span class="katex-error" title="${title}" ` +
        `style="color:${escapeHtml(errorColor)}">${escapeHtml(tex)}</span>`;
      return { raw: preserveBackslashes(span), mdxExpressions: false };
    }
  };

  return {
    name: 'satteri-katex',
    /** @param {{ value: string }} node */
    math(node) {
      return render(node.value, true);
    },
    /** @param {{ value: string }} node */
    inlineMath(node) {
      return render(node.value, false);
    },
  };
}
