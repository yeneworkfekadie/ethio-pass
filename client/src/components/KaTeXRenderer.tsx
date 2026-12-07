import React from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

interface KaTeXRendererProps {
  content: string; // Markdown / LaTeX string
  fontSize?: number;
  textColor?: string;
}

export const KaTeXRenderer: React.FC<KaTeXRendererProps> = ({
  content,
  fontSize = 16,
  textColor = '#1E293B',
}) => {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
        <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            font-size: ${fontSize}px;
            color: ${textColor};
            margin: 0;
            padding: 8px 4px;
            background-color: transparent;
            line-height: 1.5;
          }
        </style>
      </head>
      <body>
        <div id="math-content">${content}</div>
        <script>
          renderMathInElement(document.getElementById("math-content"), {
            delimiters: [
              {left: "$$", right: "$$", display: true},
              {left: "$", right: "$", display: false},
              {left: "\\(", right: "\\)", display: false},
              {left: "\\[", right: "\\]", display: true}
            ],
            throwOnError: false
          });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 50,
    width: '100%',
  },
  webview: {
    backgroundColor: 'transparent',
  },
});
