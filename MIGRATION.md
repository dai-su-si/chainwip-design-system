# v0.18.0 からの移行ガイド

v0.19.0 から、標準の一覧とパネルを共通部品で組みます。アプリが管理するデータ、ルート、権限、保存処理は、新しい部品に必要な値やコールバックとして渡します。

## 一覧

| v0.18.0 で使っていたもの | 今の組み方 |
| --- | --- |
| `FilterToolbar`、`keywordSlot`、`selectSlot`、`monthSlot`、`yearSlot` | 検索条件を `ManagedListPage.filters` に定義し、変更を `onSearch` で受け取ります。キーワードは `text`、選択は `select`、対象月は `month` を使います。年だけの選択には、年の選択肢を用意して `select` を使えます。 |
| `useListPage`、`ListSearchSchema`、`ListSearch`、`DEFAULT_LIST_SEARCH`、`withDefaultSort`、`listParams` | URL の検索条件の型、初期値、検証、API リクエストへの変換をルートやアプリ側の共通処理に移します。共通部品には取得結果と現在の `pagination`、`sort` を渡します。 |
| `RowActions`、`rowActionsColumn`、`findRowMenu`、`MenuRow`、`useRowActions` | 各行で実行できる操作を `rowActions(row)` から返します。操作は `key`、`label`、`onSelect` で定義します。「編集」と「削除」は `useStandardRowActions` で作ります（v0.27.0 から）。ほかの操作で確認が必要な場合は、`onSelect` から共通確認ダイアログを呼び出します。 |
| `LinkList` | v0.31.0 で戻しました。1行に1つの文を出し、押すと開く子リストは `LinkList` に `items`（`key`・`text`・`onClick`）・`empty`・`openLabel` を渡します。列を並べる子リストは `DataTable` と `rowOpenColumn` を組み合わせます。 |

たとえば検索条件と並べ替えを URL に保存する画面では、ルートが URL を検証し、画面は次のように一覧へ渡します。検索や並べ替えが変わったら、先頭ページを指定して取り直します。データの取得処理には、条件に合う総件数と現在ページの行を返させます。

```tsx
const rowAction = useStandardRowActions();

<ManagedListPage
  rowKey={(book) => book.id}
  columns={columns}
  data={data}
  filters={[{ key: "title", label: "書名を検索", kind: "text", value: search.title }]}
  onSearch={({ title }) => updateSearch({ title: title ?? "", page: 1 })}
  pagination={{
    page: search.page,
    pageSize: search.pageSize,
    onChange: (page, pageSize) => updateSearch({ page, pageSize }),
  }}
  sort={{ value: search.sort, onChange: (sort) => updateSearch({ sort, page: 1 }) }}
  rowActions={(book) => [rowAction.edit(() => openBook(book.id))]}
/>
```

現行の型と用途は [一覧管理画面の公開 API](MANAGED_LIST.md) を参照してください。

## パネルと説明文

- `EditPage` は `PanelPage` に置き換えます。`FormCard` は、内容を示す `title` を付けた `HeadedCard` に置き換えます。パネル全体の保存は、パネルごとのフォームで `HeadedCard.extra` に渡します。`EditPage` の下の「保存」「キャンセル」のように画面のすべてのパネルをまとめて保存する場合は、v0.33.0 から `PanelPage.save` に渡します。
- `HeadedCard.description` がパネル全体の目的や対象を伝える場合は、本文の冒頭の `PanelNote` に移します（v0.29.0。薄い色で出ます）。特定の入力欄の説明ならその欄の `extra`、操作ボタンの説明なら `ActionPanel` の対象項目の `description` に移します。
- `PanelNotice` は外します。条件があるときだけ出す知らせ（別の操作の続きで画面が開いた理由など）は、v0.30.0 から `HeadedCard.notice` に渡します。常に出す案内は帯にせず、入力に必要な注意は対象欄の補足に置き、入力エラーは対象欄に表示します。
- 見出しとパンくずは文字で示します。`HeadedCard.icon` と `Crumb.icon` の指定を取り除き、パネルの `style` による調整は整理します。
- `ActionPanel` の項目は `action` 要素から `label` と `onClick` に移します。

```tsx
<Form layout="vertical" onFinish={saveLoanSettings}>
  <HeadedCard title="貸し出し条件" extra={<PanelSaveButton />}>
    <PanelNote>この館で扱う図書の貸出条件を設定します。</PanelNote>
    <TextField
      name="loanNote"
      label="貸出時の案内"
      extra="貸出票に表示する短い案内を入力してください。"
    />
  </HeadedCard>
</Form>
```

## v0.47.0 で置き換えた口

v0.47.0 から、見た目の値を画面ごとに書かず、共通の大きさと部品から選びます。

| 前に使っていたもの | 今の組み方 |
| --- | --- |
| `TextAreaField` の `rows={{ minRows, maxRows }}` | `length` に `"short"`（既定。省ける）か `"long"` を渡します。行数は大きさごとの共通の値です。 |
| ページ送りのない子リストの `ManagedListPage` に渡した `pagination={{ page: 1, pageSize: 件数, onChange: () => {} }}` | `pagination` を省きます。 |
| antd の `Row`・`Col`（左16・右8）で組んだ2列の画面と、見出しのない antd の `Card` | `SplitPanelPage` の `main`・`side` と `SpecialPanel` に置き換えます。列の間とパネル同士の間は共通トークンです。 |
| `useNotice` の文を `style={{ whiteSpace: "pre-wrap" }}` で包んだもの | 文を文字のまま渡します。改行は部品が保ちます。 |

## v0.50.0 で置き換えた口

v0.50.0 から、上部の知らせを `useToast` 1つから出します。見た目・出る位置・出ている時間は前と同じです。

| 前に使っていたもの | 今の組み方 |
| --- | --- |
| `App.useApp()` の `message`（`message.success(文)`・`message.error({ content, key })`・`message.open({ type, content, key, duration })` など） | `const toast = useToast();` で受け、`toast.success(文)`・`toast.error(文, { key })`・`toast[種類](文, { key, duration })` と書きます。`message.destroy(key)` は `toast.close(key)` です。返り値はありません。 |
| `notifyLifecycle` の1つ目の引数の `message`（antd の `MessageInstance`） | `useToast` の返り値を渡します。ほかの引数と返り値は同じです。 |

## サイドメニューの権限

v0.21.1 から、`Sidebar.grantedPermissions` で項目の `permissions` による出し分けを共通の枠が行います。利用側で権限に応じて `hidden` を書き換えていた場合は、その処理を取り除きます。各項目に必要な権限を `permissions` に、利用者が持つ権限を `grantedPermissions` に渡します。使い方は [サイドメニュー](README.md#サイドメニュー) を参照してください。

## 誤りの画面と読み込み中

v0.41.0 から、誤りの系の画面は `ErrorView` 1つで出します。v0.43.0 で、そのとき使わなくなった口の残りも消しました。

| 前に使っていたもの | 今の組み方 |
| --- | --- |
| `ResultView` の `status: "warning"`・`"error"`・`"not-found"` と `actions` | `ErrorView` に `title`・`description` と、必要なら `next`（`"home"` か `"logout"`）を渡します。ボタンは部品が1つだけ出します。 |
| `ResultView` の `status: "loading"` | `LoadingView` を置きます。 |
| `LoadError` の `homeHref` と「再読み込み」 | `LoadError` には `error`・`what` だけを渡します。「ホーム」は `/` へ移ります。 |
| `ManagedListData` の `status: "error"` の `previous`・`onRetry` | 渡さずに消します。読めなかったときは、`error`・`what` だけを渡します（v0.43.0 で型から消しました）。 |

使い方は [外枠のない画面型と結果の画面](README.md#外枠のない画面型と結果の画面) を参照してください。

## テーマ

`ThemeProvider.values` と旧トークン API の参照を取り除きます。ブランド色は `ThemeProvider.primaryColor`、ロゴとアプリ名は `Sidebar.logoSrc` と `Sidebar.brandName` に渡します。対応版でアプリ共通の列幅や余白を変える場合は、[列幅と余白の設定](README.md#列幅と余白の設定) を参照してください。
