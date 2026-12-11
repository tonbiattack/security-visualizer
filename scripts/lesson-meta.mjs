/**
 * 教材ディレクトリから、静的なページに必要な最小限のメタ情報を読み取る。
 *
 * 教材は TypeScript/TSX で、本文を日本語/英語の両方で組み立てるため、ソースを
 * 正規表現で読むと壊れやすい。ここでは Vite の SSR ローダーで教材モジュールを
 * 評価し、既定（日本語）の `lessonJa` からメタ情報だけを取り出す。
 */
import { createServer } from 'vite';

export async function readLessons(root = process.cwd()) {
  const server = await createServer({
    root,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const mod = await server.ssrLoadModule('/src/data/lessons.ts');
    return mod.LESSONS.map((lesson) => ({
      slug: lesson.slug,
      title: lesson.title,
      summary: lesson.summary,
      category: lesson.category,
      minutes: lesson.minutes ?? 10,
      tags: lesson.tags ?? [],
    }));
  } finally {
    await server.close();
  }
}
