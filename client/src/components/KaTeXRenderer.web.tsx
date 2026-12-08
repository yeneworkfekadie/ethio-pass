import React, { useMemo, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import katex from 'katex';
import { unstable_createElement as createElement } from 'react-native-web';
import { splitMathSegments, escapeHtml } from '../utils/mathSegments';
import { KATEX_CSS } from '../vendor/katexCss';

interface KaTeXRendererProps {
  content: string;
  fontSize?: number;
  textColor?: string;
}

let katexCssInjected = false;

function ensureKatexCss() {
  if (katexCssInjected || typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.setAttribute('data-ethiopass-katex', 'true');
  style.textContent = KATEX_CSS;
  document.head.appendChild(style);
  katexCssInjected = true;
}

function segmentToHtml(seg: ReturnType<typeof splitMathSegments>[number]): string {
  if (seg.type === 'math') {
    try {
      return katex.renderToString(seg.content, {
        displayMode: seg.displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return `<code>${escapeHtml(seg.content)}</code>`;
    }
  }
  // Preserve line breaks; escape everything else (no raw HTML injection)
  return escapeHtml(seg.content).replace(/\n/g, '<br>');
}

/**
 * Web / Telegram Mini App renderer: uses the katex npm package directly
 * and injects the offline font-embedded CSS once. No CDN, no WebView.
 */
export const KaTeXRenderer: React.FC<KaTeXRendererProps> = ({
  content,
  fontSize = 16,
  textColor = '#1E293B',
}) => {
  useEffect(() => {
    ensureKatexCss();
  }, []);

  const html = useMemo(() => {
    return splitMathSegments(content ?? '')
      .map(segmentToHtml)
      .join('');
  }, [content]);

  return createElement('div', {
    style: {
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize,
      color: textColor,
      lineHeight: 1.5,
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
    },
    dangerouslySetInnerHTML: { __html: html },
  }) as unknown as React.ReactElement;
};
