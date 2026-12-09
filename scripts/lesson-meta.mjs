/**
 * 教材ディレクトリから、静的なページに必要な最小限のメタ情報を読み取る。
 *
 * 各教材は `const lesson: Lesson = { slug: '…', title: '…', … }` の形で 1 オブジェクトを
 * 定義している。ここでは単一行のプロパティだけを読む（本文や JSX には触れない）。
 */
import fs from 'node:fs';
import path from 'node:path';

const FIELDS = ['slug', 'title', 'summary', 'category'];

export function readLessons(root = process.cwd()) {
  const lessonsDir = path.join(root, 'src', 'lessons');
  const dirs = fs
    .readdirSync(lessonsDir)
    .filter((dir) => fs.statSync(path.join(lessonsDir, dir)).isDirectory())
    .sort();

  return dirs.map((dir) => {
    const source = fs.readFileSync(path.join(lessonsDir, dir, 'index.tsx'), 'utf8');
    const data = {};
    for (const field of FIELDS) {
      const match = new RegExp(`^\\s*${field}:\\s*\\r?\\n?\\s*'([^']*)'`, 'm').exec(source);
      if (!match) throw new Error(`${dir}: ${field} を読み取れませんでした`);
      data[field] = match[1];
    }
    const minutes = /^\s*minutes: (\d+),?\s*$/m.exec(source);
    data.minutes = minutes ? Number(minutes[1]) : 10;
    const tags = /^\s*tags: \[([^\]]*)\]/m.exec(source);
    data.tags = tags
      ? [...tags[1].matchAll(/'([^']*)'/g)].map((item) => item[1])
      : [];

    if (data.slug !== dir) {
      throw new Error(`${dir}: slug がディレクトリ名と一致しません (${data.slug})`);
    }
    return data;
  });
}
