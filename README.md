# chainwip-design-system

TanStack Start と Cloudflare Workers を対象に、Ant Design で業務画面を一貫して組み立てるためのデザインシステムです。標準画面では共通部品を使い、用途固有の構成は特殊パネルに収めます。画面の選び方と共通ルールは [設計の大原則](DESIGN_PRINCIPLES.md) を参照してください。

## インストール

React 19、Ant Design 6、TypeScript を使うコンポーネントライブラリです。GitHub のタグを指定してインストールします。依存バージョンは [package.json](package.json) の `peerDependencies` を参照してください。

```sh
npm install git+https://github.com/dai-su-si/chainwip-design-system.git#v0.50.0
```

```tsx
import { ThemeProvider } from "chainwip-design-system";

export function App() {
  return (
    <ThemeProvider darkMode={false}>
      <main>業務画面</main>
    </ThemeProvider>
  );
}
```

ブランドの設定には `ThemeProvider` の `primaryColor` と `Sidebar` の `brandName`・`logoSrc` を使います。データの取得、ルーティング、認証、業務ルールは利用側のアプリで実装します。

## サイドメニューの背景色の設定

`ThemeProvider` の `sidebarBackground` では、サイドメニュー（`Sidebar` の Sider と、992px未満の Drawer）の背景色を明暗ごとに設定できます。値はCSSの色の文字です。省略した方（明・暗）は、ページ本体の地の色（antd の `colorBgLayout`。明は `#ffffff`）と同じです。

```tsx
<ThemeProvider darkMode={false} sidebarBackground={{ light: "#fafafa" }}>
  <App />
</ThemeProvider>
```

色は antd の `Layout` の部品トークン `lightSiderBg` で渡し、Sider は antd がこの色で塗ります。ページ本体・上の帯・パネルの背景色、サイドメニューの右の線、メニューの項目の選んだとき・指したときの色（半透明の黒・白）は変わりません。

## 列幅と余白の設定

`ThemeProvider` の `layoutTokens` では、アプリ全体で共通部品が使う列幅と余白を設定できます。たとえば、短い値の列幅とフォームの項目間隔だけを変える場合は次のように指定します。

```tsx
<ThemeProvider
  darkMode={false}
  layoutTokens={{
    columns: { shortColumnEm: 8 },
    spacing: { formItemGap: 16 },
  }}
>
  <App />
</ThemeProvider>
```

| 設定 | 用途 | 既定値 |
| --- | --- | --- |
| `columns.shortColumnEm` | 短い値の列の幅 | 9em |
| `columns.longColumnMinEm` | 表の最小幅を計算するときの、長い値の列の幅 | 7em |
| `columns.actionsColumnWidth` | 操作列の幅 | 60px |
| `spacing.pageGutter` | パネル構成型の段・列の間隔 | 16px |
| `spacing.betweenPanels` | パネル同士の間隔 | 16px |
| `spacing.headingToBody` | パネルの見出しと本文の間隔 | 24px |
| `spacing.betweenActions` | 各種操作パネルの操作同士の間隔 | 16px |
| `spacing.relatedContent` | 操作や入力部品と対応する補足の間隔 | 8px |
| `spacing.betweenButtons` | 横に並んだボタン同士の間隔（パネルの見出しの右、画面の右上、画面の下の保存） | 12px |
| `spacing.formLabelGap` | フォームのラベルと入力欄の間隔 | 8px |
| `spacing.formItemGap` | フォームの項目同士の間隔 | 20px |

指定値は単位なしの数値で、列幅は正の有限値、余白は0以上の有限値を使用できます。`Em` で終わる列幅は基準文字サイズの倍数です。ほかの値の単位は px です。省略または無効な値には、その項目の既定値が適用されます。

## サイドメニュー

- メニューの項目と群は `MenuItem` で定義し、`Sidebar.menus`（`AppShell` では `sidebar.menus`）に渡します。
- 権限で出し分ける項目には、出すのに必要な権限を `permissions` に指定します。全員に出す項目は `null` にします。
- 利用者が持つ権限は、利用側が判定して `Sidebar.grantedPermissions` に渡します。`permissions` のどれかを持つ項目だけを表示し、表示する項目が1つもない群は見出しごと表示しません。
- 群の見出しは、項目より小さい文字の太字（antdの `fontWeightStrong`）で表示します。畳んだときは、見出しの代わりに点を表示します。
- `grantedPermissions` を省略した場合、`permissions` による絞り込みは行いません。`hidden: true` の項目は、権限にかかわらず表示しません。
- 992px以上では、サイドメニューを画面の高さで上に貼りつけます。ページを送ってもメニューは画面に残ります。メニューの項目が画面に収まらないときは、メニューの部分だけがページと別にスクロールします。上のロゴと名前、下の利用者の欄は動きません。項目を押して別の画面へ移っても、メニューのスクロールの位置は保たれます。992px未満のDrawerは、この形の外です。

```tsx
const menus: MenuItem[] = [
  {
    id: "g-manage",
    kind: "group",
    name: "管理",
    path: null,
    icon: null,
    permissions: null,
    sort: 0,
    hidden: false,
    children: [
      { id: "books", kind: "item", name: "蔵書管理", path: "/books", icon: "Book", children: null, permissions: ["book-admin"], sort: 0, hidden: false },
      { id: "members", kind: "item", name: "会員管理", path: "/members", icon: "Users", children: null, permissions: ["member-admin"], sort: 1, hidden: false },
    ],
  },
];

<AppShell sidebar={{ menus, grantedPermissions: ["book-admin"], /* ほかの値 */ }} header={header}>
  {children}
</AppShell>;
```

この例では「蔵書管理」だけを表示します。権限が空の利用者には、群「管理」を表示しません。

## パネル構成型

- `PanelPage` はパネルの本文列に使える幅を確保します。本文列の目安は640pxで、十分に広い場合は利用できる幅の約3分の2を使います。
- 列が多い表やタグの並びのように、幅が要る情報量の大きいパネルを持つ画面では、`PanelPage` に `panels="wide"` を指定します。本文列はコンテンツ幅を使います。既定は `panels="standard"` で、上の幅のままです。画面ごとに幅を調整する指定ではないため、入力欄だけの画面には指定しません。
- 左に約2/3、右に約1/3の2列にパネルを並べる画面（ホームなど）は、`SplitPanelPage` の `main`（左の列）と `side`（右の列）にパネルを渡します。列の中のパネルは上から並び、間は `betweenPanels`、列の間は `pageGutter` です（`PanelPage`・`PanelGroup` と同じ）。1200px未満は2列を縦に並べます。
- 見出しを持たない特殊パネル（打刻など、固有の業務の操作と状態だけを出すもの）は、`SpecialPanel` で包みます。枠と内側の余白は `HeadedCard` と同じで、見出しだけがありません。中身の並べ方は利用側が持ちます。
- `PanelPage` に用途ごとのパネルを置きます。横並びにする場合は `PanelGroup` の直下に各パネルを置きます。既定は最大2列で、`columns={3}` では最大3列まで並びます。同じ行のパネルは同じ高さに揃い、幅が足りない場合は折り返します。
- パネル全体の目的や対象の説明は、`HeadedCard` の本文の冒頭に `p` や `ul` で置きます。本文の最初と最後の要素の外側の余白は共通の枠が除くため、見出しから説明までは共通の24px、説明の後ろはパネルの下の余白だけになります。
- ほかの画面への入口を並べるときは、`EntryPanel` に `text`（開く先でできること）・`label`（開く先の題）・`onClick` を渡します。見出しを持たず、左に太字の文、右に名前と「＞」の白いボタンを1行に並べます。押せるのは右のボタンだけです。
- `ActionPanel` には操作ごとの `label` と `onClick` を渡します。非同期の操作では実行中に該当項目の `loading` を設定します。取り消しの重い操作は `danger` を設定し、必要な確認は `useConfirmDanger` で行います。強調する主操作があるときだけ、その項目のキーを `primaryActionKey` に渡します。
- 見出しの右に置く保存のほかの操作（子リストの「追加」、親の対象の「Excel出力」、欄を既定に戻す「初期化」など）は、`HeadedCard.actions` に `key`・`label`・`onClick` を渡します。白のボタンで左から並び、`extra`（保存）はその右に置きます。非同期の操作は実行中に `loading` を指定します。
- パネルの本文の説明（パネル全体の目的や対象）と補足の文（値がないときの案内など）は `PanelNote` で出します。薄い色で、本文の値と見分けます。本文の直下で後ろに要素があるときは、欄と欄の間（`spacing.formItemGap`）だけ空けます。`HeadedCard.notice` の帯の下も同じ間です。
- 1行に1つの文を出し、行か右端の「＞」を押すと開く子リスト（お知らせなど）は `LinkList` で出します。行がないときは `empty` の文だけを薄い色で出します。列を並べる子リストは `DataTable` と `rowOpenColumn` を組み合わせます。
- 条件があるときだけ出す知らせ（別の操作の続きで画面が開いた理由など）は `HeadedCard.notice` に渡します。本文の先頭に警告の帯で出し、値がないときは出しません。常に出す案内には使いません。
- パネルのフォームを保存する `PanelSaveButton` は `HeadedCard.extra` に置きます。既定は `primary` です。すべてのパネルの保存を通常の強調度で表示するアプリでは、ルートの `ThemeProvider` に `panelSaveButtonType="default"` を指定します。
- どのパネルにも属さず画面全体に効く操作（録音の開始・終了など）は、`PanelPage.actions` に `key`・`label`・`onClick` を渡します。パネルの列の右上に左から並び、`primary` の操作は青、ほかは白で出します。
- 画面のすべてのパネルの値をまとめて保存する画面（追加・編集の画面など）は、`PanelPage.save` に `onSave`・`onCancel`・`saving` を渡します。最後のパネルの下に、青の「保存」と白の「キャンセル」を左から並べます。

## 外枠のない画面型と結果の画面

- サイドメニューとヘッダーを出さない画面（利用者の登録の前の初回登録など）は、`AppShell` の代わりに `BareShell` で包みます。
- 外枠のない画面でパネルを並べ、まとめて保存する画面は `BarePanelPage` を使います。中央の狭い列（`barePanelPage.width`、既定520px）に、上の中央の見出し、パネル、下の中央の「保存」を縦に並べます。
- 誤りの系の画面（読み込めなかった・見つからない・続けられない）は `ErrorView` を使います。口は題 `title`（「〜できませんでした」などの1文）と補足 `description`（次に取れる操作の1文）と次の操作の種類 `next`（`"home"` か `"logout"`。既定 `"home"`）の3つだけです。アイコンを出さず、メニューとヘッダーのない外枠（`BareShell` の `center`）の中央に、題・補足・次の操作のボタン1つ（青）を出します。`"home"` は「ホーム」（`/` へページごと移る）、`"logout"` は「ログアウト」（ルートの `ThemeProvider` の `logoutHref` へページごと移る）です。ホームへ戻っても同じ画面になるとき（ログインできないなど）に `"logout"` を使います。`logoutHref` を渡さずに `"logout"` を使うと、誤りを投げます。文字の大きさ・色・余白は antd の `Result` の既定です。`AppShell` や `BareShell` の中で出すと、外枠ごと置き換えます（URL は変えません）。外枠の外ではその場に外枠ごと出します。具体的な原因（HTTP の番号など）は題と補足に書きません。
- データを読めなかったときは `LoadError`（`error`・`what`）を画面の先頭で返します。`ErrorView` に、題「情報を取得できませんでした」と補足「時間をおいて、開き直してください。」を渡すだけの包みです。`what` と理由は画面に出さず `console.error` に出します。パネルの中に誤りを出しません。
- 読み込み中の印だけを出す画面は `LoadingView` を使います。置いた場所に出し、外枠は置き換えません。
- 続けられない理由や読むだけの文（お知らせ・問い合わせの全文など）は、`useNotice` の `warning`・`info` に題と文を渡してダイアログで出します。文を文字で渡すと、改行をそのまま出します。利用側で `style` の `whiteSpace` を書いて包みません。
- 操作の結果や途中の知らせ（「保存しました」「保存しています…」など）は、`useToast` で画面の上部に出します。返り値の `success`・`error`・`info`・`warning`・`loading` に文と、必要なら `key`（同じ key の前の知らせを置き換える）・`duration`（出す秒数。0 は閉じるまで消えない）を渡します。`close(key)` で閉じます。見た目・出る位置・出ている時間は antd の `message` の既定です。利用側で `App.useApp()` の `message` を直接呼びません。
- 追加・保存・削除など、途中と終わりと誤りの知らせを出す操作は、`notifyLifecycle` に `useToast` の返り値・key・文の種類（`"create"`・`"update"`・`"delete"`）か文（`NoticeTexts`）を渡し、返った `onMutate`・`onSuccess`・`onError` を送る処理から呼びます。

```tsx
const toast = useToast();

toast.success("取り込みました");
toast.error("取り込めませんでした", { key: "import", duration: 10 });
const lifecycle = notifyLifecycle<BookInput>(toast, "book-update", "update", dialog.close);
```

## 入力欄

- 固定の選択肢から複数のタグを選ぶ場合は `TagCloudField` を使います。利用者は表示名で検索し、フォームは選んだ選択肢の値の配列を受け取ります。選んだタグを詳細や表に表示する場合は `PillTagList` を使います（入力欄で選んだタグと同じ見た目で、×だけがありません）。利用者が任意の語を追加する場合は `WordListField` を使います。
- 欄の値の候補を作るなど、入力欄の補助操作は、`TagCloudField` の `assist` に `label` と `onClick` を渡します。ボタンは欄の右に白で並びます。押しても保存せず、利用側が結果を欄の値へ入れ、利用者が確かめてからパネルの保存で確定します。処理中は `loading` を指定します。
- 画像付きのカードから1つを選ぶ場合は `ImageChoiceField` を使います。選んだ後に未選択へ戻せる欄（任意の欄）は、`clearLabel` に操作の名前を渡します。カードの下に白のボタンが出て、押すと値が `undefined` に戻ります。ボタンは選んでいないときも同じ場所に出ます。省略すると、一度選んだ後は別のカードへの選び直しだけができます。
- 複数行の文の欄（`TextAreaField`）の高さは、`length` で2つの大きさから選びます。`"short"`（既定。2〜6行。作業内容・補足など）と `"long"`（6〜16行。募集要項・問い合わせの本文など、貼り付けや長い本文を書く欄）です。行数は文の長さで最小と最大の間を伸び縮みし、欄ごとに数を渡しません。
- 選択肢や入力範囲で防げる誤りは、共通の入力欄を使って防ぎます。たとえば終了日に開始日より前の日を選べないようにする場合は、`RangeField` の終了側に `disabledDate` を渡します。
- `RangeField` と `RangeListField` は、開始・終了・付随する操作の順序を共有します。入力欄には共通の最小幅を確保し、収まらない欄や操作は次の行へ折り返します。
- 利用者が変えられない値は、変えられない表示にして防ぎます。`RangeField` の開始・終了の欄は `disabled`、3つ目の場所のチェックは `check.disabled` を指定します。
- 必須欄の未入力など、選択や入力の制約だけで防げない誤りは、利用側が `rules` に検証規則を渡し、対象欄に修正方法を表示します。たとえば「終了日は開始日以降にしてください」のように書きます。保存時の業務ルールの検証は利用側が担当します。

## サンプルと開発

表の本文のセルは、すべての表で上寄せです（`ThemeProvider` が antd の `ConfigProvider` の `table.styles.body.cell` で指定します）。標準の一覧画面は [一覧管理画面の公開 API](MANAGED_LIST.md) を参照してください。v0.18.0 から更新する場合は [移行ガイド](MIGRATION.md)、各版の変更内容は [リリースノート](CHANGELOG.md) を参照してください。

```sh
npm ci
npm run typecheck
npm run example
```

ブラウザーで [図書](http://localhost:5120/books) を開くと、架空の図書貸出データを使ったサンプルを試せます。[この例について](http://localhost:5120/about)、[入力の例](http://localhost:5120/fields)、[標準一覧](http://localhost:5120/managed-books) はそれぞれ URL から直接開けます。別のターミナルで `npx playwright install chromium` と `npm run example:screens` を実行すると、基本操作を検証してスクリーンショットを保存できます。

デモ起動中に `npm run example:audit` を実行すると、型、並べ替え、通常画面のボタン、追加と編集、関連する日付入力などを検査します。一覧の検索欄は3種類×7状態を撮り、[状態ごとの見え方の表](MANAGED_LIST.md#検索欄の状態ごとの見え方)どおりかを確かめます（画像は `.data/ui-audit/filters/`）。開いた画面のコンソールに出た警告と誤り（antd の廃止予定の口の警告など）も不合格にします（`example/audit-console.mjs`。読み込めなかった画面の見本で `LoadError` が出す誤りは除きます）。通常画面の画像は `.data/ui-audit/` に保存され、自動検査の不合格は終了コードに反映します。この検査の対象はローカルの部品デモです。

## ライセンス

[MIT](LICENSE)。一部は [antd-admin](https://github.com/zuiidea/antd-admin) に由来します。
