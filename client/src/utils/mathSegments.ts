/**
 * Splits mixed Markdown/LaTeX content into text and math segments
 * for rendering. Handles $$...$$, \[...\], $...$, \(...\).
 */

export interface MathSegment {
  type: 'text' | 'math';
  content: string;
  displayMode: boolean;
}

const MATH_REGEX = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g;

export function splitMathSegments(content: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  MATH_REGEX.lastIndex = 0;
  while ((match = MATH_REGEX.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: content.slice(lastIndex, match.index), displayMode: false });
    }
    if (match[1] !== undefined) {
      segments.push({ type: 'math', content: match[1], displayMode: true });
    } else if (match[2] !== undefined) {
      segments.push({ type: 'math', content: match[2], displayMode: true });
    } else if (match[3] !== undefined) {
      segments.push({ type: 'math', content: match[3], displayMode: false });
    } else if (match[4] !== undefined) {
      segments.push({ type: 'math', content: match[4], displayMode: false });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push({ type: 'text', content: content.slice(lastIndex), displayMode: false });
  }

  return segments.length > 0 ? segments : [{ type: 'text', content, displayMode: false }];
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
