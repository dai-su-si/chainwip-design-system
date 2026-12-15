# リリースノート

## v0.30.0

- `HeadedCard` に `notice` を追加しました。条件があるときだけ（別の操作の続きで画面が開いた理由など）、本文の先頭に警告の帯を出します。帯の下は欄と欄の間（`marginLG`）と同じです。値がないときの表示は v0.29.1 と同じです。[パネル構成型](README.md#パネル構成型)
- 大原則9を、常設の警告帯は置かず、条件があるときだけの知らせを `HeadedCard.notice` で出す形に書き直しました。

## v0.29.1

- `PanelNote` の中の最初の段落（`p`・`ul` など）が、ブラウザーの既定の上の余白を持ち、見出しから本文までの間が広がっていたのを直しました。

## v0.29.0

- パネルの本文の説明と補足の文を出す `PanelNote` を追加しました。本文の値と見分けるため薄い色（`colorTextSecondary`）で出し、段落や箇条書きを並べられます。パネルの本文の直下では段落と同じ下の余白を持ち、`Flex` や欄の値の中では余白を持ちません。[パネル構成型](README.md#パネル構成型)
- 移行: パネルの本文の冒頭の説明を素の `<p>` で書いていた場合は、`PanelNote` に置き換えると薄い色になります（`MIGRATION.md`「パネルと説明文」）。

## v0.28.0

- `HeadedCard` に `actions`（`PanelAction[]`）を追加しました。見出しの右に、保存のほかの操作（子リストの「追加」、親の対象の「Excel出力」、欄を既定に戻す「初期化」など）を白のボタンで左から並べます。`extra`（保存）はその右に、同じ間隔（`marginXS`）で置きます。`loading` を指定した操作は処理中になり、押しても繰り返しません。省略した場合の表示は v0.27.0 と同じです。[パネル構成型](README.md#パネル構成型)
- 見本の「この例について」の「貸出票の形」に、選んだ形を戻す「初期化」を置きました。

## v0.27.0

- 行の「編集」と「削除」を作る `useStandardRowActions` を追加しました。`edit(onSelect)`、確認のダイアログを開く `remove(confirm, onOk)`、確認の前に利用側の判定が要る `removeAfterCheck(onSelect)` を返します。名前・アイコン（鉛筆・ごみ箱）・危険の色・確認の「削除」は共通部品が決めます。[一覧管理画面の公開 API](MANAGED_LIST.md#行の編集と削除)
- `ManagedListRowAction.icon` は、アイコンの要素でなく lucide-react のアイコンの部品（`LucideIcon`）を受け取るように変えました。共通部品が文字の大きさ（`token.fontSize`）にそろえて表示します。
  - 移行: `icon: <Copy size={token.fontSize} />` は `icon: Copy` に書き換えてください。

## v0.26.0

- `ImageChoiceField`・`ImageChoiceCards` に `clearLabel` を追加しました。渡すと、カードの下に白のボタンを出し、押すと選んだカードを外して値を `undefined`（未選択）へ戻します。ボタンは選んでいないときも同じ場所に出し、そのときは押しても何も変えません。省略した場合の表示と操作は v0.25.0 と同じです（一度選んだ後は未選択に戻せません）。[入力欄](README.md#入力欄)
- `ImageChoiceCards` に `clearLabel` を渡すときの `onChange` は、`undefined` も受け取ります。

## v0.25.0

- 表の本文のセルを上寄せにしました（v0.24.0 までは中央寄せ）。`ThemeProvider` が antd の `ConfigProvider` の `table.styles.body.cell` に `verticalAlign: "top"` を渡し、chainwip の表と利用側の antd の `Table` のすべてに効きます。見出しの行は変わりません。
- 行の操作のボタン（`ManagedListPage` の「︙」、`rowOpenColumn` の「＞」）は、文字1行より高い分を上下へ出し、ボタンの中心を1行目の文字の中心にそろえました。このため、操作の列がある表の1行の高さは、ボタンの高さ（`controlHeight`）でなく文字1行で決まり、低くなります。読み込み中の仮の行も同じ高さにしました。

## v0.24.0

- `PillTag`・`PillTagList` の見た目を、入力欄（`TagCloudField`・`WordListField`）で選んだタグと同じにしました。antd の `Tag` の `variant="filled"`（薄い背景・枠線なし・角は `borderRadiusSM`）にし、背景（色なしのとき `colorFillSecondary`）と文字の大きさ（`fontSize`）を入力欄の選んだ項目と同じトークンにそろえました。違いは×の有無だけです。色を付けた札（例: 「進行中」）は filled の色のままです。
- 設計値 `list.pillRadius` を削除しました。札の角は antd の Tag の既定（`borderRadiusSM`）に従います。`pillRadius` を渡していた利用側は、その指定を消してください。

## v0.23.0

- `PanelPage` に `panels` を追加しました。列が多い表やタグの並びのように、幅が要る情報量の大きいパネルを持つ画面で `panels="wide"` を指定すると、本文列がコンテンツ幅を使います。省略した場合（`panels="standard"`）の表示は v0.22.0 と同じです。[パネル構成型](README.md#パネル構成型)

## v0.22.0

- `TagCloudField` に `assist`（`FieldAssist`）を追加しました。欄の右に白のボタンで入力欄の補助操作を置けます。押しても保存せず、結果は利用側が欄の値へ入れます。誤りの文・必須の印・説明の文の位置は、`assist` がないときと同じです。省略した場合の表示は v0.21.1 と同じです。[入力欄](README.md#入力欄)

## v0.21.1

- `Sidebar` に `grantedPermissions` を追加しました。利用者が持つ権限を渡すと、`MenuItem.permissions` のどれかを持つ項目だけを表示し、表示する項目がない群は表示しません。`permissions` が `null` の項目は全員に表示します。省略した場合の表示は v0.21.0 と同じです。[サイドメニュー](README.md#サイドメニュー)

## v0.21.0

- `RangeField` の3つ目の場所のチェック（`RangeCheck`）に `disabled` を追加しました。開始・終了の欄の `disabled` と同じく、変えられない値を表示だけにできます。
- パネルの本文の最初と最後の要素の外側の余白を除くようにしました。[移行ガイド](MIGRATION.md) の例どおり本文の冒頭に `p` で説明を置いたとき、見出しから説明までが24pxでなく40pxになり、パネルの下にも余白が加わる問題を修正しました。

## v0.20.0

- `ActionPanel` が各項目の処理中・危険表示と、キーで指定する主操作に対応しました。
- `ThemeProvider.panelSaveButtonType` でパネルの保存ボタンの強調度をアプリ全体で揃えられます。既定は `primary` です。
- `PanelGroup` で横並びのパネルの高さを揃え、狭い幅では折り返せます。
- 利用できる幅が変わっても、同じ部品に同じ寸法ルールを適用する原則を追加しました。
- パネル構成型の本文幅を一つの寸法ルールに揃え、画面を広げたときに本文列が途中で縮む挙動を解消しました。
- 開始・終了を組にする入力欄に共通の最小幅を設け、収まらない入力欄や付随する操作が折り返すようにしました。
- 表の初回読み込み中は並べ替え見出しを操作対象から外し、仮の行の高さと表示を実際の列構成に合わせました。利用できる高さが変わらないときは仮の行数を保ちます。
- エラー通知の表示時間に `0` を明示できるようにし、同じ文を含む案内の手順を描画するときの問題を修正しました。

## v0.19.1

- 共通の表が読み込み状態を `aria-busy` で示し、初回読み込みの仮の行に識別用の属性を付けるようにしました。再取得中は表示済みの行を引き続き操作できます。[一覧管理画面の公開 API](MANAGED_LIST.md) に確認方法を追記しました。
- 一覧の列やホバーの仕様、タグ入力と入力検証の使い方を公開文書に追記しました。
- `ThemeProvider.layoutTokens` で、共通の列幅と余白のトークンをアプリ全体で個別に上書きできるようにしました。指定を省いた項目には既定値が適用されます。[列幅と余白の設定](README.md#列幅と余白の設定)
- [v0.18.0 からの移行ガイド](MIGRATION.md) と、[固定条件で一覧を組み込む例](MANAGED_LIST.md#固定条件のある一覧を組み込む) を追加しました。

## v0.19.0

- 検索、並べ替え、ページ送り、追加、行操作をまとめた標準画面 `ManagedListPage` を追加しました。[一覧管理画面の公開 API](MANAGED_LIST.md) に導入例があります。
- 図書貸出サンプルの各画面を直接 URL で開けるようにし、メニュー遷移とブラウザーの履歴を揃えました。

### v0.18.0 からの移行

- テーマの任意上書きとトークン操作の公開 API を廃止しました。`ThemeProvider.values` を取り除き、ブランド色は `ThemeProvider.primaryColor`、ロゴと名称は `Sidebar` で設定してください。

- 共通パネルは見出し・右上の操作・本文に整理しました。`HeadedCard.description` の情報は本文または対象の入力部品の補足に移し、`style` による個別の上書きは取り除いてください。`ActionPanel` の操作は `action` 要素から `label` と `onClick` に切り替えてください。
- 一覧画面の手組み用 API を廃止しました。`useListPage`、`FilterToolbar` の検索スロット（`keywordSlot`・`selectSlot`・`monthSlot`・`yearSlot`）、`useRowActions`、`rowActionsColumn` を使う画面は、`ManagedListPage` の検索・並べ替え・ページ送り・行操作の設定に移してください。URL の検索条件の型と検証は利用側で定義します。子リストを開く操作には `DataTable` と `rowOpenColumn` を使えます。

- 行を開く一覧を `DataTable` に統一しました。`LinkList` を使っていた箇所は `DataTable` と `rowOpenColumn` に切り替えてください。開く操作だけの列は見出しを省き、狭い画面でも開くボタンが表示されます。

- パンくずを文字だけに統一し、`Crumb.icon` を廃止しました。
- パネルの見出しを文字だけに統一しました。`HeadedCard` の `icon` を指定している場合は、その指定を削除してください。

- パネル構成型の画面枠を `PanelPage` に統合しました。`EditPage` を使っていた画面は `PanelPage` に、`FormCard` は内容を示す `title` 付きの `HeadedCard` に切り替えてください。保存操作はパネルごとのフォーム内で `HeadedCard.extra` に渡します。

- 入力パネルの先頭に表示する案内用の警告帯を廃止しました。更新時は `PanelNotice` の import と使用箇所、および `FormCard`・`HeadedCard` の `notice` 指定を削除してください。
