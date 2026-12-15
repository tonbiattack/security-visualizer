/**
 * 教材ディレクトリから、静的なページに必要な最小限のメタ情報を読み取る。
 *
 * 教材は TypeScript/TSX で、本文を日本語/英語の両方で組み立てるため、ソースを
 * 正規表現で読むと壊れやすい。ここでは Vite の SSR ローダーで教材モジュールを
 * 評価し、日本語（既定）と英語の両方のメタ情報を取り出す。
 */
import { createServer } from 'vite';

async function withServer(root, fn) {
  const server = await createServer({
    root,
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    return await fn(server);
  } finally {
    await server.close();
  }
}

export async function readLessons(root = process.cwd()) {
  return withServer(root, async (server) => {
    const mod = await server.ssrLoadModule('/src/data/lessons.ts');
    const translations = await server.ssrLoadModule('/src/data/lessonsI18n.ts');
    return mod.LESSONS.map((lesson) => {
      const enBody = mod.getLessonEn?.(lesson.slug);
      const enMeta = enBody ?? translations.lessonEn?.(lesson.slug);
      return {
        slug: lesson.slug,
        title: lesson.title,
        summary: lesson.summary,
        category: lesson.category,
        minutes: lesson.minutes ?? 10,
        tags: lesson.tags ?? [],
        en: {
          title: enMeta?.title ?? lesson.title,
          summary: enMeta?.summary ?? lesson.summary,
          tags: enMeta?.tags ?? lesson.tags ?? [],
          translated: Boolean(enBody),
        },
      };
    });
  });
}

/**
 * README の一覧生成と整合性チェック用。登録順・重複・カテゴリ表示名も返す。
 */
export async function readReadmeMeta(root = process.cwd()) {
  return withServer(root, async (server) => {
    const mod = await server.ssrLoadModule('/src/data/lessons.ts');
    const i18n = await server.ssrLoadModule('/src/lib/i18n.ts');
    const lessons = mod.LESSONS.map((lesson) => {
      const enBody = mod.getLessonEn?.(lesson.slug);
      return {
        slug: lesson.slug,
        title: lesson.title,
        summary: lesson.summary,
        category: lesson.category,
        en: {
          title: enBody?.title ?? lesson.title,
          summary: enBody?.summary ?? lesson.summary,
          translated: Boolean(enBody),
        },
      };
    });
    return {
      lessons,
      categories: {
        ja: i18n.HOME_TEXT.ja.categories,
        en: i18n.HOME_TEXT.en.categories,
      },
    };
  });
}
