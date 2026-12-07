/**
 * 教材用の軽量シンタックスハイライト。
 *
 * 依存を増やさず、教材に出てくる言語だけを扱う。
 * 出力は「色クラス付きの断片」の配列で、CodeBlock が span に変換する。
 * 正確なパーサではなく、読みやすさのための近似である点に注意。
 */

export type TokenKind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'literal'
  | 'function'
  | 'property'
  | 'tag'
  | 'attr'
  | 'operator'
  | 'punctuation'
  | 'variable'
  | 'header';

export interface Token {
  text: string;
  kind: TokenKind;
}

const JS_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch',
  'case', 'break', 'continue', 'new', 'class', 'extends', 'import', 'from', 'export', 'default',
  'try', 'catch', 'finally', 'throw', 'async', 'await', 'yield', 'typeof', 'instanceof', 'in',
  'of', 'delete', 'void', 'this', 'super', 'static', 'interface', 'type', 'enum',
  'implements', 'declare', 'namespace', 'readonly', 'public', 'private', 'protected', 'as',
]);

const JS_LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);

const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET',
  'DELETE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP', 'BY', 'ORDER', 'HAVING',
  'LIMIT', 'OFFSET', 'UNION', 'ALL', 'AS', 'LIKE', 'IN', 'IS', 'NULL', 'CREATE', 'TABLE',
  'DROP', 'ALTER', 'INDEX', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'DISTINCT', 'COUNT',
  'SUM', 'AVG', 'MIN', 'MAX', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
]);

const BASH_KEYWORDS = new Set([
  'if', 'then', 'else', 'elif', 'fi', 'for', 'in', 'do', 'done', 'while', 'case', 'esac',
  'function', 'return', 'export', 'local', 'echo', 'cd', 'curl', 'grep', 'sed', 'awk', 'cat',
  'rm', 'cp', 'mv', 'sudo', 'chmod', 'chown', 'openssl', 'node', 'npm', 'git',
]);

type Language = 'js' | 'json' | 'http' | 'bash' | 'html' | 'sql' | 'text';

function languageOf(lang: string): Language {
  const value = lang.toLowerCase();
  if (['js', 'javascript', 'ts', 'typescript', 'jsx', 'tsx'].includes(value)) return 'js';
  if (value === 'json') return 'json';
  if (value === 'http') return 'http';
  if (['bash', 'sh', 'shell', 'console'].includes(value)) return 'bash';
  if (['html', 'xml', 'svg'].includes(value)) return 'html';
  if (value === 'sql') return 'sql';
  return 'text';
}

function push(tokens: Token[], text: string, kind: TokenKind) {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last && last.kind === kind) last.text += text;
  else tokens.push({ text, kind });
}

/** 引用符を閉じるまでを 1 つの文字列として切り出す（閉じなければ行末まで）。 */
function readString(source: string, start: number, quote: string, multiline: boolean): number {
  let index = start + 1;
  while (index < source.length) {
    const char = source[index];
    if (char === '\\') {
      index += 2;
      continue;
    }
    if (char === quote) return index + 1;
    if (char === '\n' && !multiline) return index;
    index += 1;
  }
  return source.length;
}

function tokenizeJs(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    const rest = source.slice(index);

    if (rest.startsWith('//')) {
      const end = source.indexOf('\n', index);
      const stop = end === -1 ? source.length : end;
      push(tokens, source.slice(index, stop), 'comment');
      index = stop;
      continue;
    }
    if (rest.startsWith('/*')) {
      const end = source.indexOf('*/', index + 2);
      const stop = end === -1 ? source.length : end + 2;
      push(tokens, source.slice(index, stop), 'comment');
      index = stop;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      const stop = readString(source, index, char, char === '`');
      push(tokens, source.slice(index, stop), 'string');
      index = stop;
      continue;
    }
    if (/\d/.test(char)) {
      const match = /^\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?/i.exec(rest);
      const text = match ? match[0] : char;
      push(tokens, text, 'number');
      index += text.length;
      continue;
    }
    if (/[A-Za-z_$]/.test(char)) {
      const match = /^[A-Za-z_$][\w$]*/.exec(rest);
      const word = match ? match[0] : char;
      const after = source.slice(index + word.length);
      if (JS_KEYWORDS.has(word)) push(tokens, word, 'keyword');
      else if (JS_LITERALS.has(word)) push(tokens, word, 'literal');
      else if (/^\s*\(/.test(after)) push(tokens, word, 'function');
      else if (source.slice(0, index).endsWith('.')) push(tokens, word, 'property');
      else push(tokens, word, 'plain');
      index += word.length;
      continue;
    }
    if ('{}[]();,.:?'.includes(char)) {
      push(tokens, char, 'punctuation');
      index += 1;
      continue;
    }
    if ('+-*/%<>=!&|^~'.includes(char)) {
      push(tokens, char, 'operator');
      index += 1;
      continue;
    }
    push(tokens, char, 'plain');
    index += 1;
  }
  return tokens;
}

function tokenizeJson(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    const rest = source.slice(index);
    if (char === '"') {
      const stop = readString(source, index, '"', false);
      const text = source.slice(index, stop);
      const after = source.slice(stop);
      push(tokens, text, /^\s*:/.test(after) ? 'property' : 'string');
      index = stop;
      continue;
    }
    if (/[-\d]/.test(char) && /^-?\d/.test(rest)) {
      const match = /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i.exec(rest);
      const text = match ? match[0] : char;
      push(tokens, text, 'number');
      index += text.length;
      continue;
    }
    if (rest.startsWith('true') || rest.startsWith('false') || rest.startsWith('null')) {
      const word = rest.startsWith('true') ? 'true' : rest.startsWith('false') ? 'false' : 'null';
      push(tokens, word, 'literal');
      index += word.length;
      continue;
    }
    if ('{}[],:'.includes(char)) {
      push(tokens, char, 'punctuation');
      index += 1;
      continue;
    }
    push(tokens, char, 'plain');
    index += 1;
  }
  return tokens;
}

function tokenizeHttp(source: string): Token[] {
  const tokens: Token[] = [];
  const lines = source.split('\n');
  lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) push(tokens, '\n', 'plain');
    if (!line) return;
    if (lineIndex === 0) {
      const match = /^(\S+)(\s+)(\S+)(\s+)(\S+)(.*)$/.exec(line);
      if (match) {
        push(tokens, match[1], 'keyword');
        push(tokens, match[2], 'plain');
        push(tokens, match[3], 'string');
        push(tokens, match[4], 'plain');
        push(tokens, match[5], 'literal');
        push(tokens, match[6], 'plain');
        return;
      }
    }
    const header = /^([A-Za-z0-9-]+)(:)(.*)$/.exec(line);
    if (header) {
      push(tokens, header[1], 'header');
      push(tokens, header[2], 'punctuation');
      push(tokens, header[3], 'string');
      return;
    }
    push(tokens, line, 'plain');
  });
  return tokens;
}

function tokenizeBash(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  let lineStart = true;
  while (index < source.length) {
    const char = source[index];
    const rest = source.slice(index);
    if (lineStart && rest.startsWith('#!')) {
      const end = source.indexOf('\n', index);
      const stop = end === -1 ? source.length : end;
      push(tokens, source.slice(index, stop), 'comment');
      index = stop;
      continue;
    }
    if (char === '#' && (index === 0 || /\s/.test(source[index - 1]))) {
      const end = source.indexOf('\n', index);
      const stop = end === -1 ? source.length : end;
      push(tokens, source.slice(index, stop), 'comment');
      index = stop;
      continue;
    }
    if (char === '\n') {
      push(tokens, char, 'plain');
      lineStart = true;
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      const stop = readString(source, index, char, false);
      push(tokens, source.slice(index, stop), 'string');
      index = stop;
      continue;
    }
    if (char === '$') {
      const match = /^\$\{[^}]*\}|^\$[A-Za-z_]\w*/.exec(rest);
      const text = match ? match[0] : char;
      push(tokens, text, 'variable');
      index += text.length;
      continue;
    }
    if (/[A-Za-z_./-]/.test(char)) {
      const match = /^[A-Za-z_][\w.-]*/.exec(rest);
      const word = match ? match[0] : char;
      if (lineStart && BASH_KEYWORDS.has(word)) push(tokens, word, 'keyword');
      else if (word.startsWith('-')) push(tokens, word, 'attr');
      else push(tokens, word, lineStart ? 'function' : 'plain');
      lineStart = false;
      index += word.length;
      continue;
    }
    if (/\s/.test(char)) {
      push(tokens, char, 'plain');
      index += 1;
      continue;
    }
    push(tokens, char, 'operator');
    lineStart = false;
    index += 1;
  }
  return tokens;
}

function tokenizeHtml(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const rest = source.slice(index);
    if (rest.startsWith('<!--')) {
      const end = source.indexOf('-->', index + 4);
      const stop = end === -1 ? source.length : end + 3;
      push(tokens, source.slice(index, stop), 'comment');
      index = stop;
      continue;
    }
    if (rest.startsWith('</') || rest.startsWith('<')) {
      const end = source.indexOf('>', index);
      const stop = end === -1 ? source.length : end + 1;
      const chunk = source.slice(index, stop);
      // タグ名・属性名・属性値をざっくり分解する
      const pattern = /(<\/?)([A-Za-z][\w:-]*)|([A-Za-z_:][\w:.-]*)(=)("[^"]*"|'[^']*')?|(\/?>)/g;
      let cursor = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(chunk))) {
        if (match.index > cursor) push(tokens, chunk.slice(cursor, match.index), 'plain');
        if (match[1]) {
          push(tokens, match[1], 'punctuation');
          push(tokens, match[2], 'tag');
        } else if (match[3]) {
          push(tokens, match[3], 'attr');
          if (match[4]) push(tokens, match[4], 'operator');
          if (match[5]) push(tokens, match[5], 'string');
        } else if (match[6]) {
          push(tokens, match[6], 'punctuation');
        }
        cursor = pattern.lastIndex;
      }
      if (cursor < chunk.length) push(tokens, chunk.slice(cursor), 'plain');
      index = stop;
      continue;
    }
    const next = source.indexOf('<', index);
    const stop = next === -1 ? source.length : next;
    push(tokens, source.slice(index, stop), 'plain');
    index = stop;
  }
  return tokens;
}

function tokenizeSql(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const char = source[index];
    const rest = source.slice(index);
    if (rest.startsWith('--')) {
      const end = source.indexOf('\n', index);
      const stop = end === -1 ? source.length : end;
      push(tokens, source.slice(index, stop), 'comment');
      index = stop;
      continue;
    }
    if (char === "'" || char === '"') {
      const stop = readString(source, index, char, false);
      push(tokens, source.slice(index, stop), 'string');
      index = stop;
      continue;
    }
    if (/\d/.test(char)) {
      const match = /^\d+(?:\.\d+)?/.exec(rest);
      const text = match ? match[0] : char;
      push(tokens, text, 'number');
      index += text.length;
      continue;
    }
    if (/[A-Za-z_]/.test(char)) {
      const match = /^[A-Za-z_]\w*/.exec(rest);
      const word = match ? match[0] : char;
      push(tokens, SQL_KEYWORDS.has(word.toUpperCase()) ? word : word, SQL_KEYWORDS.has(word.toUpperCase()) ? 'keyword' : 'plain');
      index += word.length;
      continue;
    }
    if ('(),;.=*'.includes(char)) {
      push(tokens, char, 'punctuation');
      index += 1;
      continue;
    }
    push(tokens, char, 'plain');
    index += 1;
  }
  return tokens;
}

export function tokenize(code: string, lang = 'text'): Token[] {
  switch (languageOf(lang)) {
    case 'js':
      return tokenizeJs(code);
    case 'json':
      return tokenizeJson(code);
    case 'http':
      return tokenizeHttp(code);
    case 'bash':
      return tokenizeBash(code);
    case 'html':
      return tokenizeHtml(code);
    case 'sql':
      return tokenizeSql(code);
    default:
      return [{ text: code, kind: 'plain' }];
  }
}
