# 一覧管理画面の公開 API

対応構成は TanStack Start、Cloudflare Workers、Ant Design です。ルート側ではパッケージの入口から `ManagedListPage` を読み込みます。検索欄を渡すと一覧管理画面、検索欄を省くと検索なし一覧管理画面になります。どちらも同じ共通部品を使います。

## 利用側が指定するもの

| 入力 | 契約 |
| --- | --- |
| `rowKey` | 行を一意に識別する安定した文字列を返します。 |
| `columns` | 列のキー、見出し、種類（`short` または `long`）、文字列や数値を返す `value` を指定します。状態タグなどのセル表示には `render` を指定できます。並べ替えに対応する列には `sortable` を指定します。 |
| `filters` と `onSearch` | テキスト、選択肢、年月から検索欄を定義します。選択肢と年月は選択時に適用します。選択肢が多い欄には `search` を指定すると、語を入れて表示名で候補を絞れます。テキストは入力欄の検索操作で適用します。各欄は個別にクリアでき、変更後の条件一式を `onSearch` で受け取れます。年月の値は `YYYY-MM`、未指定は空文字です。 |
| `onAdd` | 追加可能なときだけ渡します。共通の「追加」ボタンが右上に表示されます。 |
| `rowActions` | 行ごとに操作名と実行処理を返します。必要に応じて操作アイコンを、lucide-react のアイコンの部品（例: `Copy`）で指定できます。共通部品が文字の大きさにそろえて表示します。「編集」と「削除」は `useStandardRowActions` で作ります。権限や状態に応じて、利用側が操作を選びます。 |
| `data` | 初回読込（`loading`）、表示（`ready`）、表示を保った再取得（`refreshing`）、取得失敗（`error`）を渡します。再取得には表示済みの行を渡します。取得失敗のときは、絞り込みの行と表を出さず、メニューとヘッダーごとページ全体を誤りの画面（`LoadError`・`ErrorView`。題「情報を取得できませんでした」、補足「時間をおいて、開き直してください。」、操作「ホーム」）にします。読めなかった理由（`error`）と読もうとしたものの名前（`what`。例: 「図書一覧」）を渡します。この2つは画面に出さず、`console.error` に出します。 |
| `emptyText` | 一覧が空のときに表示する業務上必要なメッセージを、任意で指定します。 |
| `pagination` と `sort` | 現在のページ番号（1始まり）、ページサイズ、必要に応じて並べ替えを指定します。ページ送りをしない一覧（パネルの中の、件数の少ない子リストなど）は `pagination` を省きます。省くとページ送りを出さず、渡した行をすべて出します。ページサイズを利用者が選べる場合は `showSizeChanger` を指定し、変更後のページ番号とサイズを `onChange` で受け取ります。未指定の並び順は `null` です。並べ替え対応列では昇順・降順を切り替えます。 |

共通部品は、上段の左に検索欄、右に該当する場合の「追加」、その下に表を配置します。選択肢と年月の検索欄は、欄の名前（`label`）を値の前に出し続けます。値を選んだ後も、何で絞っているかが分かるようにするためです。テキストの検索欄は、欄の名前を placeholder で出し、打ち始めると消します。名前を前に出し続けると、打った文字が名前の続きに読めるためです。欄の幅は、値の部分の共通の幅に名前の幅を足したもので、名前は切れません。利用側は欄の幅を指定しません。幅に収まらない検索欄は「ほかの絞り込み」にまとめます。利用側は業務データ、検索や並べ替えの意味、権限、遷移先、保存・削除処理を持ちます。検索条件や並べ替えの変更時は、利用側で先頭ページに戻します。利用側は、検索欄を1項目1欄にします。表に出す列ごとに1つの欄を置き、1つの欄はその列の値だけを探します。自由な文の列はテキスト（欄の名前は「書名を検索」のように「<列名>を検索」）、決まった値の列は選択肢（欄の名前は列名）にします。複数の欄に値を入れたら、すべてに合う行だけを出します。表にない列の欄は置かず、列を外したら、同じ変更でその列の欄も外します。1つの欄が複数の列を探したり、列にない値で行が出たりすると、利用者はどの列で当たったのか、なぜその行が出たのかが分からないためです。

## 行の「編集」と「削除」

行の「編集」（鉛筆）と「削除」（ごみ箱・危険の色）は、どの一覧でも名前・アイコン・確認を同じにします。`useStandardRowActions` が返す関数で作ります。

- `edit(onSelect)`: 「編集」。
- `remove(confirm, onOk)`: 「削除」。押すと確認のダイアログ（`useConfirmDanger`、ボタンは「削除」）を開き、確認の「削除」で `onOk` を呼びます。`confirm` には題と本文を渡します。
- `removeAfterCheck(onSelect)`: 確認の前に利用側の判定（サーバーへの問い合わせなど）が要る「削除」。押したときは `onSelect` だけを呼びます。削除してよいと分かったら、利用側が `useConfirmDanger` で確認を開きます。

```tsx
const rowAction = useStandardRowActions();

<ManagedListPage
  // ほかの指定
  rowActions={(book) => [
    rowAction.edit(() => openBook(book.id)),
    { key: "copy", label: "複製", icon: Copy, onSelect: () => copyBook(book.id) },
    rowAction.remove(
      { title: "この図書を削除しますか", content: `「${book.title}」を削除します。元に戻せません。` },
      () => deleteBook(book.id),
    ),
  ]}
/>
```

## 表の表示と操作

- 日付や状態などの短い値には `short` を指定します。書名や説明などは `long` を指定し、1行に収まらない部分は「…」で省略します。列幅は共通部品が設定します。
- `short` と操作列は共通の幅を使い、`long` は共通の最小幅を確保したうえで残りの幅を使います。広い画面の中の狭いパネルでも同じ寸法ルールを適用します。子リストの `DataTable` でも、列に `useColumnKinds().short` と `useColumnKinds().long` を使うと同じ配分になります。
- 画面が狭くてもデータ列は表示し、収まらない部分は表の中で横にスクロールできます。行操作を設定した場合は右端の「操作」列にメニューを表示します。768px未満では「操作」列を隠し、対象の行を押すか、行にフォーカスして Enter または Space を押すとメニューが開きます。
- 本文のセルは上寄せです。タグが折り返して行が高くなっても、各列の1行目の文字と行の操作のメニューのボタンが同じ高さにそろいます。見出しの行は今までどおりです。
- 行の操作や選択のない表示専用の表では、マウスを載せても行の色を変えません。ホバーの有無は表全体で決まります。
- 初回読み込みでは、同じ列構成の仮の行を表示して、実データに切り替わるときのレイアウトのずれを抑えます。この間は見出しから並べ替えを実行できません。実データの件数によって表の高さは変わります。表示後の再取得では、`refreshing` に表示済みの行を渡すと実データを表示したまま更新できます。

表の共通枠は `[data-chainwip-table]` で指定できます。枠の `aria-busy` は初回読み込みと一覧管理画面の再取得中に `true` になります。仮の行にだけ `[data-chainwip-skeleton-row]` が付きます。テストで行を操作するときは、対象の登録番号など、実データに固有のセルが表示されるまで待ちます。更新結果を確かめる場合は、セルの値が期待する値に変わるまで待ちます。

## 使用例

```tsx
import { ManagedListPage } from "chainwip-design-system";

type Book = { id: string; title: string; status: string };

export function BooksPage({ books, addBook, editBook }: {
  books: Book[];
  addBook: () => void;
  editBook: (id: string) => void;
}) {
  return (
    <ManagedListPage
      rowKey={(book) => book.id}
      columns={[
        { key: "title", label: "書名", kind: "long", value: (book) => book.title },
        { key: "status", label: "状態", kind: "short", value: (book) => book.status },
      ]}
      data={{ status: "ready", rows: books, total: books.length }}
      onAdd={addBook}
      rowActions={(book) => [
        { key: "edit", label: "編集", onSelect: () => editBook(book.id) },
      ]}
    />
  );
}
```

検索付きの実装は、図書貸出サンプルの[標準一覧](http://localhost:5120/managed-books)で確認できます。

データ状態ごとの確認には、[空](http://localhost:5120/managed-books?state=empty)、[初回読み込み](http://localhost:5120/managed-books?state=loading)、[再取得中](http://localhost:5120/managed-books?state=refreshing)、[取得失敗](http://localhost:5120/managed-books?state=error)、[長文・多列](http://localhost:5120/managed-books?state=wide)の URL を使います。

## 固定条件のある一覧を組み込む

親画面が館と対象月を決める貸出報告書では、親の値を一覧の取得条件に使います。ユーザーが変更する条件だけを `filters` に入れ、検索条件が変わったら先頭ページから取り直します。固定条件も検索欄に表示する必要がある場合は、その欄を `disabled: true` で指定します。`onSearch` には表示した固定欄の値も含まれるため、取得条件の固定値は常に親画面から取ります。親画面で固定値を確認できる場合は、その欄を `filters` から省けます。

```tsx
<HeadedCard title="貸出記録">
  <ManagedListPage
    rowKey={(loan) => loan.id}
    columns={loanColumns}
    data={loans}
    pagination={pagination}
    filters={[
      { key: "month", label: "対象月", kind: "month", value: report.month, disabled: true },
      { key: "title", label: "書名", kind: "text", value: search.title },
    ]}
    onSearch={({ title }) => updateLoanSearch({
      libraryId: report.libraryId,
      month: report.month,
      title: title ?? "",
      page: 1,
    })}
  />
</HeadedCard>
```

この例の `loans` は、親画面が決めた館・対象月と、利用者に許可された範囲の取得結果です。検索、ページ送り、並べ替えのどの取得でも、同じ固定条件と権限を適用します。

`ManagedListPage` は画面全体の枠を作らないため、検索や行操作が必要な一覧をパネルに置けます。パネルに置いた一覧の取得失敗は、パネルの中に誤りを出さないよう、利用側が画面の先頭で `LoadError` を返してページ全体の誤りの画面にします。固定条件だけで検索欄を表示しない場合は `filters` と `onSearch` を省けます。検索欄も「追加」もない場合、一覧のツールバーは表示されません。表示中心の子リストは `DataTable` を使います。報告書の Excel 出力など、親画面に対する操作は親画面で管理します。パネル構成型では、その操作の対象となるパネルの右上に置きます。
