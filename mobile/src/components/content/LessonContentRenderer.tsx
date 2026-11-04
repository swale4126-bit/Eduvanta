// Pure React Native Rich Educational Content & Formula Renderer

import React from 'react';
import { View, Text } from 'react-native';
import { Theme } from '../../theme/lightTheme';
import { ReaderFontSize } from '../../store/useLessonProgressStore';
import { createContentRendererStyles } from './LessonContentRenderer.styles';

interface LessonContentRendererProps {
  content: string;
  theme: Theme;
  fontSize?: ReaderFontSize;
}

/**
 * Format math expressions for clean mobile readability
 * Converts LaTeX constructs like \frac{a}{b} -> (a / b) and removes excess slashes
 */
function formatMathExpression(raw: string): string {
  let cleaned = raw
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\,/g, ' ')
    .replace(/\\/g, '')
    .trim();
  return cleaned;
}

/**
 * Renders inline formatting: bold (**), italic (*), inline code (`), and inline math ($)
 */
function renderInlineText(text: string, styles: ReturnType<typeof createContentRendererStyles>) {
  // Regex pattern matching tokens: **bold**, *italic*, `code`, and $math$
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\$[^$]+\$)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <Text key={index} style={styles.bold}>
          {part.slice(2, -2)}
        </Text>
      );
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <Text key={index} style={styles.italic}>
          {part.slice(1, -1)}
        </Text>
      );
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <Text key={index} style={styles.inlineCode}>
          {part.slice(1, -1)}
        </Text>
      );
    }

    if (part.startsWith('$') && part.endsWith('$')) {
      const math = formatMathExpression(part.slice(1, -1));
      return (
        <Text key={index} style={[styles.bold, { color: styles.bold.color }]}>
          {math}
        </Text>
      );
    }

    return <Text key={index}>{part}</Text>;
  });
}

export const LessonContentRenderer: React.FC<LessonContentRendererProps> = ({
  content,
  theme,
  fontSize = 'medium',
}) => {
  const styles = React.useMemo(
    () => createContentRendererStyles(theme, fontSize),
    [theme, fontSize]
  );

  // Split lines into distinct content blocks
  const blocks = React.useMemo(() => {
    if (!content) return [];
    const lines = content.split('\n');
    const result: Array<{
      type: 'h1' | 'h2' | 'h3' | 'math' | 'code' | 'callout' | 'numbered' | 'bullet' | 'paragraph';
      content: string;
      number?: string;
    }> = [];

    let insideCode = false;
    let codeBuffer: string[] = [];

    let insideMath = false;
    let mathBuffer: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Code fence toggles
      if (trimmed.startsWith('```')) {
        if (insideCode) {
          result.push({ type: 'code', content: codeBuffer.join('\n') });
          codeBuffer = [];
          insideCode = false;
        } else {
          insideCode = true;
        }
        continue;
      }
      if (insideCode) {
        codeBuffer.push(line);
        continue;
      }

      // Block math toggle $$...$$
      if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 2) {
        const mathContent = trimmed.slice(2, -2);
        result.push({ type: 'math', content: formatMathExpression(mathContent) });
        continue;
      } else if (trimmed === '$$') {
        if (insideMath) {
          result.push({ type: 'math', content: formatMathExpression(mathBuffer.join(' ')) });
          mathBuffer = [];
          insideMath = false;
        } else {
          insideMath = true;
        }
        continue;
      }
      if (insideMath) {
        mathBuffer.push(line);
        continue;
      }

      if (!trimmed) {
        continue; // skip blank lines
      }

      // Headings
      if (trimmed.startsWith('# ')) {
        result.push({ type: 'h1', content: trimmed.replace(/^#\s+/, '') });
      } else if (trimmed.startsWith('## ')) {
        result.push({ type: 'h2', content: trimmed.replace(/^##\s+/, '') });
      } else if (trimmed.startsWith('### ')) {
        result.push({ type: 'h3', content: trimmed.replace(/^###\s+/, '') });
      } else if (trimmed.startsWith('>')) {
        // Callout or quote
        result.push({
          type: 'callout',
          content: trimmed.replace(/^>\s*/, '').replace(/^\[!NOTE\]\s*/, ''),
        });
      } else if (/^\d+\.\s+/.test(trimmed)) {
        // Numbered list
        const match = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (match) {
          result.push({ type: 'numbered', number: match[1], content: match[2] });
        } else {
          result.push({ type: 'paragraph', content: trimmed });
        }
      } else if (/^[-*]\s+/.test(trimmed)) {
        // Bullet list
        result.push({
          type: 'bullet',
          content: trimmed.replace(/^[-*]\s+/, ''),
        });
      } else {
        result.push({ type: 'paragraph', content: trimmed });
      }
    }

    return result;
  }, [content]);

  return (
    <View style={styles.container}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'h1':
            return (
              <Text key={index} style={styles.h1}>
                {block.content}
              </Text>
            );

          case 'h2':
            return (
              <Text key={index} style={styles.h2}>
                {block.content}
              </Text>
            );

          case 'h3':
            return (
              <Text key={index} style={styles.h3}>
                {block.content}
              </Text>
            );

          case 'math':
            return (
              <View key={index} style={styles.mathBlock}>
                <View style={styles.mathBadge}>
                  <Text style={styles.mathBadgeText}>Formula</Text>
                </View>
                <Text style={styles.mathFormulaText}>{block.content}</Text>
              </View>
            );

          case 'code':
            return (
              <View key={index} style={styles.codeBlock}>
                <Text style={styles.codeText}>{block.content}</Text>
              </View>
            );

          case 'callout':
            return (
              <View key={index} style={styles.calloutBlock}>
                <Text style={styles.calloutIcon}>💡</Text>
                <View style={styles.calloutContent}>
                  <Text style={styles.calloutText}>
                    {renderInlineText(block.content, styles)}
                  </Text>
                </View>
              </View>
            );

          case 'numbered':
            return (
              <View key={index} style={styles.numberedItem}>
                <View style={styles.numberBadge}>
                  <Text style={styles.numberBadgeText}>{block.number}</Text>
                </View>
                <Text style={styles.listContent}>
                  {renderInlineText(block.content, styles)}
                </Text>
              </View>
            );

          case 'bullet':
            return (
              <View key={index} style={styles.bulletItem}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.listContent}>
                  {renderInlineText(block.content, styles)}
                </Text>
              </View>
            );

          case 'paragraph':
          default:
            return (
              <Text key={index} style={styles.paragraph}>
                {renderInlineText(block.content, styles)}
              </Text>
            );
        }
      })}
    </View>
  );
};
