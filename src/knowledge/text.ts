/** Minúsculas, sin acentos ni signos; conserva `+`, `#` y `.` dentro de nombres como c++, c# o node.js. */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .replace(/\.(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** «a, b y c» / «a, b and c». */
export function joinList(items: string[], lang: 'es' | 'en'): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ${lang === 'es' ? 'y' : 'and'} ${items[items.length - 1]}`;
}

/** Primera frase de un texto. */
export const firstSentence = (text: string) => text.split(/(?<=[.!?])\s/)[0] ?? text;
