import type { Localized } from './cases.ts';
import type { Reference } from '../types';

export type LanguageId = 'go' | 'java' | 'typescript' | 'python';

export type ExampleStatus = 'compiled' | 'tested' | 'not-run';

export interface LanguageExample {
  language: LanguageId;
  /** 実行環境・バージョン */
  runtime: string;
  /** 使用する標準ライブラリ / フレームワーク */
  stack: Localized;
  /** 安全な実装例（短く自己完結） */
  code: string;
  /** この例で押さえる点 */
  points: Localized[];
  /** よくある誤り */
  pitfalls: Localized[];
  /** 実行・検証の状態 */
  status: ExampleStatus;
  statusNote: Localized;
  /** 公式資料 */
  references: Reference[];
}

export interface LanguageTheme {
  id: string;
  title: Localized;
  summary: Localized;
  /** 何が問題になるか */
  risk: Localized;
  /** 言語をまたぐ原則 */
  principle: Localized;
  /** 言語ごとの例 */
  examples: LanguageExample[];
  /** 関連教材 slug */
  relatedLessons: string[];
  /** 確認日 */
  checkedOn: string;
}

export const LANGUAGE_ORDER: LanguageId[] = ['go', 'java', 'typescript', 'python'];

export const LANGUAGE_LABELS: Record<LanguageId, string> = {
  go: 'Go',
  java: 'Java',
  typescript: 'TypeScript',
  python: 'Python',
};

export const EXAMPLE_STATUS_LABELS: Record<ExampleStatus, Localized> = {
  compiled: { ja: 'コンパイル確認済み', en: 'Compiled' },
  tested: { ja: '実行テスト済み', en: 'Tested' },
  'not-run': { ja: '未実行（抜粋）', en: 'Not run (excerpt)' },
};

export const LANGUAGE_EXAMPLES_CHECKED = '2026-12-17';

const NOT_RUN_NOTE: Localized = {
  ja: 'この例は説明用の抜粋で、この環境ではコンパイル・実行していません。',
  en: 'This example is an explanatory excerpt and was not compiled or run in this environment.',
};

export const LANGUAGE_THEMES: LanguageTheme[] = [
  {
    id: 'sql-injection',
    title: { ja: 'SQL インジェクションを防ぐ', en: 'Prevent SQL injection' },
    summary: {
      ja: '値はプレースホルダで渡し、SQL 文を文字列連結で組み立てない。',
      en: 'Pass values through placeholders; never build SQL by string concatenation.',
    },
    risk: {
      ja: '入力を SQL 文に連結すると、WHERE 条件の変更やテーブル全体の読み出しにつながる。',
      en: 'Concatenating input into SQL can change WHERE clauses or expose whole tables.',
    },
    principle: {
      ja: 'SQL 文と値を分離する。表名・列名など識別子は固定の許可リストから選ぶ。',
      en: 'Separate SQL text from values. Choose identifiers such as table and column names from a fixed allowlist.',
    },
    relatedLessons: ['sql-injection'],
    checkedOn: LANGUAGE_EXAMPLES_CHECKED,
    examples: [
      {
        language: 'go',
        runtime: 'Go 1.27',
        stack: { ja: 'database/sql + 標準ドライバ', en: 'database/sql with a standard driver' },
        code: `type User struct {
	ID    int64
	Name  string
	Email string
}

func findUser(ctx context.Context, db *sql.DB, id int64) (*User, error) {
	row := db.QueryRowContext(ctx,
		"SELECT id, name, email FROM users WHERE id = ?", id)
	var u User
	if err := row.Scan(&u.ID, &u.Name, &u.Email); err != nil {
		return nil, err
	}
	return &u, nil
}`,
        points: [
          { ja: '`?` プレースホルダに値を渡し、SQL 文は固定する。', en: 'Pass values to `?` placeholders and keep the SQL text fixed.' },
          { ja: 'PostgreSQL などはドライバに応じて `$1` を使う。', en: 'Some drivers, such as PostgreSQL, use `$1` instead of `?`.' },
          { ja: '表名・列名はプレースホルダにできないため、許可リストで選ぶ。', en: 'Table and column names cannot be placeholders; select them from an allowlist.' },
        ],
        pitfalls: [
          { ja: '`fmt.Sprintf` で SQL 文を組み立てる。', en: 'Building SQL with `fmt.Sprintf`.' },
          { ja: '`db.Query("... WHERE id = " + id)` のように連結する。', en: 'Concatenating input such as `db.Query("... WHERE id = " + id)`.', },
        ],
        status: 'compiled',
        statusNote: {
          ja: 'Go 1.27 で `go build` を確認済み（ドライバは使わずコンパイルのみ）。',
          en: 'Verified with `go build` on Go 1.27 (compile only, no driver).',
        },
        references: [
          { title: 'Go: SQL injection', titleEn: 'Go: SQL injection', url: 'https://go.dev/doc/database/sql-injection', source: 'その他' },
          { title: 'database/sql', titleEn: 'database/sql', url: 'https://pkg.go.dev/database/sql', source: 'その他' },
        ],
      },
      {
        language: 'java',
        runtime: 'Java 21 / Spring Framework 7.1',
        stack: { ja: 'Spring JdbcClient', en: 'Spring JdbcClient' },
        code: `public User findUser(long id) {
    return jdbcClient.sql("SELECT id, name, email FROM users WHERE id = ?")
        .param(id)
        .query((rs, rowNum) -> new User(
            rs.getLong("id"), rs.getString("name"), rs.getString("email")))
        .optional()
        .orElse(null);
}`,
        points: [
          { ja: '`?` に `.param(...)` で値を渡す。', en: 'Bind values with `.param(...)` to the `?` placeholder.' },
          { ja: '`JdbcClient` は Spring Framework 6.1 以降で使える。', en: '`JdbcClient` is available from Spring Framework 6.1.' },
          { ja: '動的な並び替え列は許可リストで選ぶ。', en: 'Choose dynamic sort columns from an allowlist.' },
        ],
        pitfalls: [
          { ja: '文字列連結で SQL を組み立てる。', en: 'Building SQL by string concatenation.' },
          { ja: '`Statement` にユーザー入力をそのまま渡す。', en: 'Passing user input directly to a `Statement`.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Spring: Parameter handling', titleEn: 'Spring: Parameter handling', url: 'https://docs.spring.io/spring-framework/reference/data-access/jdbc/parameter-handling.html', source: 'その他' },
        ],
      },
      {
        language: 'typescript',
        runtime: 'Node.js 26 / node-postgres',
        stack: { ja: 'pg（node-postgres）', en: 'pg (node-postgres)' },
        code: `const result = await pool.query(
  'SELECT id, name, email FROM users WHERE id = $1',
  [userId],
);
const user = result.rows[0] ?? null;`,
        points: [
          { ja: '`$1` プレースホルダに配列で値を渡す。', en: 'Pass values as an array to the `$1` placeholder.' },
          { ja: 'SQL 文はテンプレートリテラルで組み立てない。', en: 'Do not build the SQL text with template literals.' },
          { ja: '識別子は許可リストで選ぶ。', en: 'Select identifiers from an allowlist.' },
        ],
        pitfalls: [
          { ja: '`query(`... ${id}`)` のように埋め込む。', en: 'Embedding input such as `query(`... ${id}`)`.' },
          { ja: '`$1` をクォートで囲む。', en: 'Wrapping `$1` in quotes.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'node-postgres: Queries', titleEn: 'node-postgres: Queries', url: 'https://node-postgres.com/features/queries', source: 'その他' },
        ],
      },
      {
        language: 'python',
        runtime: 'Python 3.13',
        stack: { ja: 'sqlite3（標準ライブラリ）', en: 'sqlite3 (standard library)' },
        code: `def find_user(conn: sqlite3.Connection, user_id: int):
    return conn.execute(
        "SELECT id, name, email FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()`,
        points: [
          { ja: '`?` にタプルで値を渡す。', en: 'Pass values as a tuple to the `?` placeholder.' },
          { ja: '`executemany` でもプレースホルダを使う。', en: 'Use placeholders with `executemany` as well.' },
          { ja: '識別子は許可リストで選ぶ。', en: 'Select identifiers from an allowlist.' },
        ],
        pitfalls: [
          { ja: 'f-string で SQL を組み立てる。', en: 'Building SQL with an f-string.' },
          { ja: '`%` 演算子で値を埋め込む。', en: 'Embedding values with the `%` operator.' },
        ],
        status: 'tested',
        statusNote: {
          ja: 'Python 3.13 の sqlite3 で実行確認済み（インメモリ DB）。',
          en: 'Verified by running with sqlite3 on Python 3.13 (in-memory DB).',
        },
        references: [
          { title: 'sqlite3 — Python 3.13', titleEn: 'sqlite3 — Python 3.13', url: 'https://docs.python.org/3.13/library/sqlite3.html', source: 'その他' },
        ],
      },
    ],
  },
  {
    id: 'authorization',
    title: { ja: '認可（オブジェクト単位の権限確認）', en: 'Authorization (object-level checks)' },
    summary: {
      ja: '認証だけで終わらせず、操作対象のオブジェクトが本人のものかを毎回確認する。',
      en: 'Do not stop at authentication; check on every request that the target object belongs to the caller.',
    },
    risk: {
      ja: 'ID を差し替えるだけで他人の注文・文書・プロフィールを読める（IDOR）。',
      en: 'Changing an ID can expose another user\'s order, document or profile (IDOR).',
    },
    principle: {
      ja: '認可はサーバ側で行い、所有者の条件をクエリに含めるか、取得後に照合する。存在を隠す場合は 404 を返す。',
      en: 'Authorize on the server: include the owner condition in the query or compare after loading. Return 404 when existence should be hidden.',
    },
    relatedLessons: ['session-idor'],
    checkedOn: LANGUAGE_EXAMPLES_CHECKED,
    examples: [
      {
        language: 'go',
        runtime: 'Go 1.27',
        stack: { ja: 'net/http', en: 'net/http' },
        code: `func getOrder(w http.ResponseWriter, r *http.Request) {
	order, err := store.FindOrder(r.Context(), r.PathValue("id"))
	if err != nil {
		http.Error(w, "not found", http.StatusNotFound)
		return
	}
	if order.OwnerID != currentUser(r).ID {
		http.Error(w, "not found", http.StatusNotFound)
		return
	}
	writeJSON(w, order)
}`,
        points: [
          { ja: '取得後に所有者を照合し、不一致なら 404 を返す。', en: 'Compare the owner after loading and return 404 on mismatch.' },
          { ja: '`r.PathValue` は Go 1.22 以降の標準機能。', en: '`r.PathValue` is standard from Go 1.22.' },
          { ja: '認証済みでも認可は別に確認する。', en: 'Authentication does not replace authorization.' },
        ],
        pitfalls: [
          { ja: '画面でボタンを隠すだけで済ませる。', en: 'Only hiding the button in the UI.' },
          { ja: '403 と 404 を混同して存在を漏らす。', en: 'Leaking existence by mixing 403 and 404.' },
        ],
        status: 'compiled',
        statusNote: {
          ja: 'Go 1.27 で `go build` を確認済み（ハンドラの依存はスタブ）。',
          en: 'Verified with `go build` on Go 1.27 (handler dependencies stubbed).',
        },
        references: [
          { title: 'OWASP: Authorization Cheat Sheet', titleEn: 'OWASP: Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html', source: 'OWASP' },
        ],
      },
      {
        language: 'java',
        runtime: 'Java 21 / Spring Security 7.2',
        stack: { ja: 'Spring Security / Spring MVC', en: 'Spring Security / Spring MVC' },
        code: `public Order getOrder(long id, String currentUserId) {
    Order order = repository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    if (!order.getOwnerId().equals(currentUserId)) {
        throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return order;
}`,
        points: [
          { ja: '取得後に所有者を照合し、不一致なら 404 を返す。', en: 'Compare the owner after loading and return 404 on mismatch.' },
          { ja: '`@PreAuthorize` でも表現できるが、引数と式の対応を確認する。', en: '`@PreAuthorize` can express this too; check how arguments map to the expression.' },
          { ja: '認証済みでも認可は別に確認する。', en: 'Authentication does not replace authorization.' },
        ],
        pitfalls: [
          { ja: '`@PreAuthorize` の式がメソッド引数と合っていない。', en: 'A `@PreAuthorize` expression that does not match the method arguments.' },
          { ja: 'リポジトリの `findById` だけで返す。', en: 'Returning the result of `findById` without an ownership check.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Spring Security: Authorize HTTP requests', titleEn: 'Spring Security: Authorize HTTP requests', url: 'https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html', source: 'その他' },
        ],
      },
      {
        language: 'typescript',
        runtime: 'Node.js 26 / Express',
        stack: { ja: 'Express', en: 'Express' },
        code: `app.get('/orders/:id', requireAuth, async (req, res) => {
  const order = await orders.findById(req.params.id);
  if (!order || order.userId !== req.user.id) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.json(order);
});`,
        points: [
          { ja: '取得後に所有者を照合し、不一致なら 404 を返す。', en: 'Compare the owner after loading and return 404 on mismatch.' },
          { ja: '`requireAuth` は認証だけを担当する。', en: '`requireAuth` handles authentication only.' },
          { ja: '一覧 API でも絞り込み条件に所有者を含める。', en: 'Include the owner condition in list queries too.' },
        ],
        pitfalls: [
          { ja: '`req.params.id` をそのまま信じる。', en: 'Trusting `req.params.id` as is.' },
          { ja: 'フロントエンドの表示制御だけで守る。', en: 'Relying only on front-end display control.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'OWASP: Authorization Cheat Sheet', titleEn: 'OWASP: Authorization Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html', source: 'OWASP' },
        ],
      },
      {
        language: 'python',
        runtime: 'Python 3.13 / Django 5.2',
        stack: { ja: 'Django', en: 'Django' },
        code: `def order_detail(request, order_id):
    order = get_object_or_404(Order, pk=order_id, owner=request.user)
    return render(request, "orders/detail.html", {"order": order})`,
        points: [
          { ja: '所有者をクエリ条件に含め、他人のオブジェクトは 404 にする。', en: 'Include the owner in the query so another user\'s object returns 404.' },
          { ja: '`get_object_or_404` は存在しない場合も 404 を返す。', en: '`get_object_or_404` also returns 404 when the object does not exist.' },
          { ja: '一覧でも `filter(owner=request.user)` を使う。', en: 'Use `filter(owner=request.user)` for lists too.' },
        ],
        pitfalls: [
          { ja: '`get_object_or_404(Order, pk=order_id)` だけで返す。', en: 'Returning `get_object_or_404(Order, pk=order_id)` alone.' },
          { ja: 'テンプレートで所有者を隠すだけにする。', en: 'Only hiding the owner in the template.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Django: Authentication', titleEn: 'Django: Authentication', url: 'https://docs.djangoproject.com/en/5.2/topics/auth/default/', source: 'その他' },
        ],
      },
    ],
  },
  {
    id: 'input-validation',
    title: { ja: '入力検証（境界で型と範囲を確かめる）', en: 'Input validation (check type and range at the boundary)' },
    summary: {
      ja: '外部から届く値は境界で検証し、検証済みの型だけを内部で使う。',
      en: 'Validate external input at the boundary and use only the validated type inside.',
    },
    risk: {
      ja: '不正な型・範囲・未知のフィールドが後段の処理や保存に流れ込む。',
      en: 'Invalid types, ranges or unknown fields flow into later processing or storage.',
    },
    principle: {
      ja: '許可する形をスキーマで定義し、未知のフィールドを拒否する。クライアント側の検証は補助として扱う。',
      en: 'Define the allowed shape as a schema and reject unknown fields. Treat client-side validation as a convenience only.',
    },
    relatedLessons: ['sql-injection', 'xss', 'ssrf'],
    checkedOn: LANGUAGE_EXAMPLES_CHECKED,
    examples: [
      {
        language: 'go',
        runtime: 'Go 1.27',
        stack: { ja: 'encoding/json', en: 'encoding/json' },
        code: `type CreateUser struct {
	Email string
	Age   int
}

func createUser(w http.ResponseWriter, r *http.Request) {
	var in CreateUser
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		http.Error(w, "invalid input", http.StatusBadRequest)
		return
	}
	if !strings.Contains(in.Email, "@") || in.Age < 0 || in.Age > 120 {
		http.Error(w, "invalid input", http.StatusBadRequest)
		return
	}
	// 検証済みの値だけを使う
}`,
        points: [
          { ja: '`DisallowUnknownFields` で未知のフィールドを拒否する。', en: 'Reject unknown fields with `DisallowUnknownFields`.' },
          { ja: '`MaxBytesReader` で本文サイズを制限する。', en: 'Limit the body size with `MaxBytesReader`.' },
          { ja: '型・範囲・長さを明示的に確認する。', en: 'Check type, range and length explicitly.' },
        ],
        pitfalls: [
          { ja: '`json.Unmarshal` の結果をそのまま保存する。', en: 'Saving the result of `json.Unmarshal` as is.' },
          { ja: 'クライアント側の検証だけを信じる。', en: 'Trusting client-side validation alone.' },
        ],
        status: 'compiled',
        statusNote: {
          ja: 'Go 1.27 で `go build` を確認済み。',
          en: 'Verified with `go build` on Go 1.27.',
        },
        references: [
          { title: 'encoding/json', titleEn: 'encoding/json', url: 'https://pkg.go.dev/encoding/json', source: 'その他' },
          { title: 'OWASP: Input Validation Cheat Sheet', titleEn: 'OWASP: Input Validation Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html', source: 'OWASP' },
        ],
      },
      {
        language: 'java',
        runtime: 'Java 21 / Spring Framework 7.1',
        stack: { ja: 'Jakarta Bean Validation', en: 'Jakarta Bean Validation' },
        code: `public record CreateUserRequest(
    @NotBlank @Email String email,
    @Min(0) @Max(120) int age) {}

@PostMapping("/users")
public ResponseEntity<Void> create(@Valid @RequestBody CreateUserRequest request) {
    service.create(request);
    return ResponseEntity.status(HttpStatus.CREATED).build();
}`,
        points: [
          { ja: '`@Valid` で Bean Validation を実行する。', en: 'Trigger Bean Validation with `@Valid`.' },
          { ja: '制約違反は 400 として返し、内部メッセージを漏らさない。', en: 'Return 400 on constraint violations without leaking internal messages.' },
          { ja: '`record` と制約アノテーションを組み合わせられる。', en: 'Combine `record` with constraint annotations.' },
        ],
        pitfalls: [
          { ja: '`@Valid` を付け忘れる。', en: 'Forgetting `@Valid`.' },
          { ja: '`@RequestBody` の値をそのまま保存する。', en: 'Saving the `@RequestBody` value as is.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Spring: Bean Validation', titleEn: 'Spring: Bean Validation', url: 'https://docs.spring.io/spring-framework/reference/core/validation/beanvalidation.html', source: 'その他' },
        ],
      },
      {
        language: 'typescript',
        runtime: 'Node.js 26 / Zod 4',
        stack: { ja: 'Zod', en: 'Zod' },
        code: `import { z } from 'zod';

const CreateUser = z.object({
  email: z.email(),
  age: z.number().int().min(0).max(120),
});

const parsed = CreateUser.safeParse(req.body);
if (!parsed.success) {
  return res.status(400).json({ error: 'Invalid input' });
}
const input = parsed.data;`,
        points: [
          { ja: '`safeParse` で例外を投げずに検証結果を受け取る。', en: 'Use `safeParse` to get a result without throwing.' },
          { ja: '`parsed.data` の型だけを内部で使う。', en: 'Use only the type of `parsed.data` inside.' },
          { ja: 'Zod 4 では `z.email()` を使う。', en: 'Use `z.email()` in Zod 4.' },
        ],
        pitfalls: [
          { ja: '`req.body` を型注釈だけで信じる。', en: 'Trusting `req.body` through a type annotation alone.' },
          { ja: '`parse` の例外を処理しない。', en: 'Not handling the exception from `parse`.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Zod: Basics', titleEn: 'Zod: Basics', url: 'https://zod.dev/basics', source: 'その他' },
        ],
      },
      {
        language: 'python',
        runtime: 'Python 3.13 / Pydantic 2',
        stack: { ja: 'Pydantic', en: 'Pydantic' },
        code: `from pydantic import BaseModel, EmailStr, Field

class CreateUser(BaseModel):
    email: EmailStr
    age: int = Field(ge=0, le=120)

@app.post("/users")
def create_user(payload: CreateUser):
    return {"email": payload.email, "age": payload.age}`,
        points: [
          { ja: '`EmailStr` は `email-validator` が必要。', en: '`EmailStr` requires `email-validator`.' },
          { ja: '`Field` で範囲を制約する。', en: 'Constrain the range with `Field`.' },
          { ja: '検証済みのモデルだけを内部で使う。', en: 'Use only the validated model inside.' },
        ],
        pitfalls: [
          { ja: '`dict` のまま受け取って後で検証する。', en: 'Accepting a `dict` and validating later.' },
          { ja: '`EmailStr` の依存を入れずに使う。', en: 'Using `EmailStr` without its dependency.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Pydantic: Models', titleEn: 'Pydantic: Models', url: 'https://docs.pydantic.dev/latest/concepts/models/', source: 'その他' },
        ],
      },
    ],
  },
  {
    id: 'ssrf',
    title: { ja: 'SSRF を防ぐ（外部 URL の取得先を制限する）', en: 'Prevent SSRF (restrict outbound URL targets)' },
    summary: {
      ja: '取得先を許可リストで絞り、名前解決後の IP とリダイレクトも確認する。',
      en: 'Restrict targets with an allowlist and check resolved IPs and redirects.',
    },
    risk: {
      ja: '利用者が指定した URL をサーバが取得すると、内部ネットワークやメタデータサービスへ到達し得る。',
      en: 'When the server fetches a user-supplied URL, it may reach internal networks or metadata services.',
    },
    principle: {
      ja: 'スキームとホストを許可リストで限定し、解決された IP が内部・ループバック・リンクローカルでないことを確認する。リダイレクトは無効化するか再検証する。',
      en: 'Limit scheme and host with an allowlist, verify resolved IPs are not internal, loopback or link-local, and disable or re-check redirects.',
    },
    relatedLessons: ['ssrf'],
    checkedOn: LANGUAGE_EXAMPLES_CHECKED,
    examples: [
      {
        language: 'go',
        runtime: 'Go 1.27',
        stack: { ja: 'net/http, net/url', en: 'net/http, net/url' },
        code: `var allowedHosts = map[string]bool{"api.example.com": true}

func safeClient() *http.Client {
	dialer := &net.Dialer{Timeout: 5 * time.Second}
	transport := &http.Transport{
		DialContext: func(ctx context.Context, network, addr string) (net.Conn, error) {
			host, port, err := net.SplitHostPort(addr)
			if err != nil || !allowedHosts[host] {
				return nil, errors.New("blocked host")
			}
			ips, err := net.DefaultResolver.LookupIPAddr(ctx, host)
			if err != nil {
				return nil, err
			}
			for _, ip := range ips {
				if ip.IP.IsLoopback() || ip.IP.IsPrivate() || ip.IP.IsLinkLocalUnicast() {
					return nil, errors.New("blocked address")
				}
			}
			return dialer.DialContext(ctx, network, net.JoinHostPort(ips[0].IP.String(), port))
		},
	}
	return &http.Client{
		Transport: transport,
		Timeout:   5 * time.Second,
		CheckRedirect: func(*http.Request, []*http.Request) error {
			return http.ErrUseLastResponse
		},
	}
}`,
        points: [
          { ja: '`DialContext` で解決済み IP を確認し、その IP へ接続する。', en: 'Check the resolved IP in `DialContext` and connect to that IP.' },
          { ja: '`CheckRedirect` でリダイレクトを止める。', en: 'Stop redirects with `CheckRedirect`.' },
          { ja: 'スキームとホストを許可リストで限定する。', en: 'Limit scheme and host with an allowlist.' },
        ],
        pitfalls: [
          { ja: 'URL の文字列だけを見て内部 IP を弾く。', en: 'Blocking internal IPs by inspecting only the URL string.' },
          { ja: '名前解決と接続の間に IP が変わる（DNS リバインディング）。', en: 'The IP can change between lookup and connect (DNS rebinding).' },
        ],
        status: 'compiled',
        statusNote: {
          ja: 'Go 1.27 で `go build` を確認済み。',
          en: 'Verified with `go build` on Go 1.27.',
        },
        references: [
          { title: 'net/http', titleEn: 'net/http', url: 'https://pkg.go.dev/net/http', source: 'その他' },
          { title: 'net/url', titleEn: 'net/url', url: 'https://pkg.go.dev/net/url', source: 'その他' },
          { title: 'OWASP: SSRF Prevention Cheat Sheet', titleEn: 'OWASP: SSRF Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html', source: 'OWASP' },
        ],
      },
      {
        language: 'java',
        runtime: 'Java 21',
        stack: { ja: 'java.net.http.HttpClient', en: 'java.net.http.HttpClient' },
        code: `private static final Set<String> ALLOWED_HOSTS = Set.of("api.example.com");

byte[] fetch(String raw) throws IOException, InterruptedException {
    URI uri = URI.create(raw);
    if (!"https".equals(uri.getScheme()) || !ALLOWED_HOSTS.contains(uri.getHost())) {
        throw new IllegalArgumentException("blocked URL");
    }
    for (InetAddress address : InetAddress.getAllByName(uri.getHost())) {
        if (address.isLoopbackAddress() || address.isSiteLocalAddress()
                || address.isLinkLocalAddress() || address.isAnyLocalAddress()) {
            throw new IllegalArgumentException("blocked address");
        }
    }
    HttpClient client = HttpClient.newBuilder()
        .followRedirects(HttpClient.Redirect.NEVER)
        .connectTimeout(Duration.ofSeconds(5))
        .build();
    HttpRequest request = HttpRequest.newBuilder(uri)
        .timeout(Duration.ofSeconds(5)).GET().build();
    return client.send(request, HttpResponse.BodyHandlers.ofByteArray()).body();
}`,
        points: [
          { ja: '`URI` でスキームとホストを確認する。', en: 'Check scheme and host with `URI`.' },
          { ja: '`InetAddress` でループバック・サイトローカル・リンクローカルを拒否する。', en: 'Reject loopback, site-local and link-local addresses with `InetAddress`.' },
          { ja: '`Redirect.NEVER` でリダイレクトを止める。', en: 'Stop redirects with `Redirect.NEVER`.' },
        ],
        pitfalls: [
          { ja: '`URL` の文字列だけで判定する。', en: 'Judging by the `URL` string alone.' },
          { ja: 'リダイレクト先を再検証しない。', en: 'Not re-validating redirect targets.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'java.net.URI', titleEn: 'java.net.URI', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/URI.html', source: 'その他' },
          { title: 'java.net.InetAddress', titleEn: 'java.net.InetAddress', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/net/InetAddress.html', source: 'その他' },
          { title: 'java.net.http.HttpClient', titleEn: 'java.net.http.HttpClient', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpClient.html', source: 'その他' },
        ],
      },
      {
        language: 'typescript',
        runtime: 'Node.js 26',
        stack: { ja: 'node:url, node:dns, fetch', en: 'node:url, node:dns, fetch' },
        code: `import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

const ALLOWED = new Set(['api.example.com']);

function isPrivate(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }
  const lower = ip.toLowerCase();
  return lower === '::1' || lower.startsWith('fc') ||
    lower.startsWith('fd') || lower.startsWith('fe80');
}

export async function fetchSafe(raw: string): Promise<Response> {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || !ALLOWED.has(url.hostname)) {
    throw new Error('blocked URL');
  }
  const addresses = await lookup(url.hostname, { all: true });
  if (addresses.some((a) => isPrivate(a.address))) {
    throw new Error('blocked address');
  }
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
}`,
        points: [
          { ja: '`URL` でスキームとホストを確認する。', en: 'Check scheme and host with `URL`.' },
          { ja: '`lookup` で解決された全 IP を確認する。', en: 'Check every resolved IP from `lookup`.' },
          { ja: '`redirect: "manual"` でリダイレクトを止める。', en: 'Stop redirects with `redirect: "manual"`.' },
        ],
        pitfalls: [
          { ja: '`fetch` にそのまま URL を渡す。', en: 'Passing the URL straight to `fetch`.' },
          { ja: 'IPv6 の内部アドレスを見落とす。', en: 'Missing internal IPv6 addresses.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Node.js: URL', titleEn: 'Node.js: URL', url: 'https://nodejs.org/api/url.html', source: 'その他' },
          { title: 'Node.js: DNS', titleEn: 'Node.js: DNS', url: 'https://nodejs.org/api/dns.html', source: 'その他' },
        ],
      },
      {
        language: 'python',
        runtime: 'Python 3.13',
        stack: { ja: 'urllib.parse, ipaddress, urllib.request', en: 'urllib.parse, ipaddress, urllib.request' },
        code: `import ipaddress
import socket
import urllib.request
from urllib.parse import urlparse

ALLOWED_HOSTS = {"api.example.com"}

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ValueError("redirect blocked")

def fetch_safe(raw: str) -> bytes:
    parsed = urlparse(raw)
    if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
        raise ValueError("blocked URL")
    for info in socket.getaddrinfo(parsed.hostname, 443, type=socket.SOCK_STREAM):
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
            raise ValueError("blocked address")
    opener = urllib.request.build_opener(NoRedirect)
    request = urllib.request.Request(raw, method="GET")
    with opener.open(request, timeout=5) as response:
        return response.read(1 << 20)`,
        points: [
          { ja: '`urlparse` でスキームとホストを確認する。', en: 'Check scheme and host with `urlparse`.' },
          { ja: '`getaddrinfo` の全結果を `ipaddress` で確認する。', en: 'Check every `getaddrinfo` result with `ipaddress`.' },
          { ja: '`NoRedirect` でリダイレクトを止める。', en: 'Stop redirects with `NoRedirect`.' },
        ],
        pitfalls: [
          { ja: '`urlopen` にそのまま URL を渡す。', en: 'Passing the URL straight to `urlopen`.' },
          { ja: '`is_private` だけで判定し、ループバックを見落とす。', en: 'Checking only `is_private` and missing loopback.' },
        ],
        status: 'tested',
        statusNote: {
          ja: 'Python 3.13 で、許可外 URL が拒否されることを実行確認済み（外部通信は行っていません）。',
          en: 'Verified on Python 3.13 that a disallowed URL is rejected (no outbound request was made).',
        },
        references: [
          { title: 'urllib.parse — Python 3.13', titleEn: 'urllib.parse — Python 3.13', url: 'https://docs.python.org/3.13/library/urllib.parse.html', source: 'その他' },
          { title: 'ipaddress — Python 3.13', titleEn: 'ipaddress — Python 3.13', url: 'https://docs.python.org/3.13/library/ipaddress.html', source: 'その他' },
        ],
      },
    ],
  },
  {
    id: 'error-handling-secrets',
    title: { ja: 'エラー処理と秘密管理', en: 'Error handling and secrets management' },
    summary: {
      ja: '詳細はサーバ側のログに残し、利用者には一般的なエラーだけを返す。秘密は環境やシークレットマネージャから読み込む。',
      en: 'Keep details in server-side logs and return only a generic error to the caller. Load secrets from the environment or a secret manager.',
    },
    risk: {
      ja: 'スタックトレースや内部メッセージの露出は攻撃の手がかりになる。秘密の直書きはリポジトリやログから漏れる。',
      en: 'Stack traces and internal messages give attackers clues. Hard-coded secrets leak through repositories and logs.',
    },
    principle: {
      ja: '利用者向けの応答と運用向けのログを分ける。秘密はコードに書かず、環境変数やシークレットマネージャから読み込み、ログに出さない。',
      en: 'Separate the caller-facing response from operational logs. Do not put secrets in code; load them from environment variables or a secret manager and keep them out of logs.',
    },
    relatedLessons: ['error-information-leak', 'secrets-management'],
    checkedOn: LANGUAGE_EXAMPLES_CHECKED,
    examples: [
      {
        language: 'go',
        runtime: 'Go 1.27',
        stack: { ja: 'log/slog, os', en: 'log/slog, os' },
        code: `func handle(w http.ResponseWriter, r *http.Request) {
	if err := doWork(r.Context()); err != nil {
		slog.Error("request failed", "err", err, "path", r.URL.Path)
		http.Error(w, "internal error", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func loadAPIKey() (string, error) {
	key := os.Getenv("APP_API_KEY")
	if key == "" {
		return "", errors.New("APP_API_KEY is not set")
	}
	return key, nil
}`,
        points: [
          { ja: '詳細は `slog` に残し、応答は一般的な文言にする。', en: 'Log details with `slog` and return a generic message.' },
          { ja: '秘密は環境変数から読み込み、ログに値を出さない。', en: 'Read secrets from environment variables and never log their values.' },
          { ja: '秘密が未設定なら起動時に失敗させる。', en: 'Fail at startup when a required secret is missing.' },
        ],
        pitfalls: [
          { ja: '`err.Error()` をそのまま応答に返す。', en: 'Returning `err.Error()` directly in the response.' },
          { ja: '秘密をコードやログに書く。', en: 'Writing secrets into code or logs.' },
        ],
        status: 'compiled',
        statusNote: {
          ja: 'Go 1.27 で `go build` を確認済み。',
          en: 'Verified with `go build` on Go 1.27.',
        },
        references: [
          { title: 'log/slog', titleEn: 'log/slog', url: 'https://pkg.go.dev/log/slog', source: 'その他' },
          { title: 'Go: Error handling', titleEn: 'Go: Error handling', url: 'https://go.dev/blog/error-handling-and-go', source: 'その他' },
          { title: 'OWASP: Error Handling Cheat Sheet', titleEn: 'OWASP: Error Handling Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html', source: 'OWASP' },
        ],
      },
      {
        language: 'java',
        runtime: 'Java 21 / Spring Framework 7.1',
        stack: { ja: 'Spring MVC, SLF4J', en: 'Spring MVC, SLF4J' },
        code: `@RestControllerAdvice
public class ApiExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handle(Exception ex) {
        log.error("request failed", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(Map.of("error", "internal error"));
    }
}`,
        points: [
          { ja: '`@RestControllerAdvice` で例外を一括処理する。', en: 'Handle exceptions in one place with `@RestControllerAdvice`.' },
          { ja: '詳細は SLF4J に記録し、応答は一般的な文言にする。', en: 'Log details with SLF4J and return a generic message.' },
          { ja: '秘密は環境変数やシークレットマネージャから読み込む。', en: 'Load secrets from environment variables or a secret manager.' },
        ],
        pitfalls: [
          { ja: '例外メッセージやスタックトレースを応答に含める。', en: 'Including exception messages or stack traces in the response.' },
          { ja: '秘密を `application.properties` に直書きする。', en: 'Hard-coding secrets in `application.properties`.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Spring: REST exceptions', titleEn: 'Spring: REST exceptions', url: 'https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html', source: 'その他' },
          { title: 'OWASP: Secrets Management Cheat Sheet', titleEn: 'OWASP: Secrets Management Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html', source: 'OWASP' },
        ],
      },
      {
        language: 'typescript',
        runtime: 'Node.js 26 / Express',
        stack: { ja: 'Express, process.env', en: 'Express, process.env' },
        code: `app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  console.error('request failed', err);
  res.status(500).json({ error: 'Internal server error' });
});

const apiKey = process.env.APP_API_KEY;
if (!apiKey) throw new Error('APP_API_KEY is not set');`,
        points: [
          { ja: 'Express のエラー処理ミドルウェアは引数 4 つで定義する。', en: 'Define Express error middleware with four arguments.' },
          { ja: '詳細はサーバ側のログに残し、応答は一般的な文言にする。', en: 'Log details server-side and return a generic message.' },
          { ja: '秘密は `process.env` から読み込み、ログに出さない。', en: 'Read secrets from `process.env` and keep them out of logs.' },
        ],
        pitfalls: [
          { ja: '`err.message` をそのまま応答に返す。', en: 'Returning `err.message` directly in the response.' },
          { ja: '秘密を `.env` のままリポジトリにコミットする。', en: 'Committing `.env` with secrets to the repository.' },
        ],
        status: 'not-run',
        statusNote: NOT_RUN_NOTE,
        references: [
          { title: 'Express: Error handling', titleEn: 'Express: Error handling', url: 'https://expressjs.com/en/guide/error-handling.html', source: 'その他' },
          { title: 'Node.js: Errors', titleEn: 'Node.js: Errors', url: 'https://nodejs.org/docs/latest-v24.x/api/errors.html', source: 'その他' },
        ],
      },
      {
        language: 'python',
        runtime: 'Python 3.13',
        stack: { ja: 'logging, secrets, os', en: 'logging, secrets, os' },
        code: `import logging
import os
import secrets

logger = logging.getLogger(__name__)

def handle_request():
    try:
        do_work()
    except Exception:
        logger.exception("request failed")
        return {"error": "internal error"}, 500

def new_token() -> str:
    return secrets.token_urlsafe(32)

def load_api_key() -> str:
    key = os.environ.get("APP_API_KEY")
    if not key:
        raise RuntimeError("APP_API_KEY is not set")
    return key`,
        points: [
          { ja: '`logger.exception` でスタックトレースをサーバ側に残す。', en: 'Record the stack trace server-side with `logger.exception`.' },
          { ja: 'トークン生成には `secrets` を使う。', en: 'Use `secrets` to generate tokens.' },
          { ja: '秘密は環境変数から読み込み、ログに出さない。', en: 'Read secrets from environment variables and keep them out of logs.' },
        ],
        pitfalls: [
          { ja: '例外の文字列をそのまま応答に返す。', en: 'Returning the exception string directly in the response.' },
          { ja: '`random` でトークンを生成する。', en: 'Generating tokens with `random`.' },
        ],
        status: 'tested',
        statusNote: {
          ja: 'Python 3.13 で、トークン生成と秘密未設定時の例外を実行確認済み。',
          en: 'Verified on Python 3.13 that token generation works and a missing secret raises an error.',
        },
        references: [
          { title: 'logging — Python 3.13', titleEn: 'logging — Python 3.13', url: 'https://docs.python.org/3.13/library/logging.html', source: 'その他' },
          { title: 'secrets — Python 3.13', titleEn: 'secrets — Python 3.13', url: 'https://docs.python.org/3.13/library/secrets.html', source: 'その他' },
        ],
      },
    ],
  },
];

export function getLanguageTheme(id: string): LanguageTheme | undefined {
  return LANGUAGE_THEMES.find((theme) => theme.id === id);
}

export function getLanguageExample(theme: LanguageTheme, language: LanguageId): LanguageExample {
  return theme.examples.find((example) => example.language === language) ?? theme.examples[0];
}
