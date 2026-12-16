// 共通の表示設定の型と、内部の部品が設定を読むためのコンテキスト。
import { createContext, useContext } from "react";
import type { GlobalToken, ThemeConfig } from "antd";

/** antdのテーマのうち、明暗のどちらか一方の値。algorithm（明暗の計算）は ThemeProvider が決める */
export type ThemeValues = {
  /** antdの token の上書き（例: fontSize、fontFamily、borderRadius、colorBgLayout） */
  token: NonNullable<ThemeConfig["token"]>;
  /** antdの部品ごとの token の上書き（例: Button、Input、Menu）。Table の選んだ行の色は ThemeProvider が token から導く */
  components: NonNullable<ThemeConfig["components"]>;
};

/** スクロールバーの色（CSSの色の文字） */
export type ScrollbarColors = {
  track: string;
  thumb: string;
  thumbHover: string;
};

/** antdの token のうち、値が数のものの名前（例: marginXXS、fontSize） */
export type NumericTokenName = { [K in keyof GlobalToken]-?: GlobalToken[K] extends number ? K : never }[keyof GlobalToken];

/** 複数行の文の欄の大きさ。short は既定、long は長い本文を書く欄 */
export type TextAreaLength = "short" | "long";

export type DesignValues = {
  /** 明と暗のantdのテーマ */
  theme: { light: ThemeValues; dark: ThemeValues };
  /** スクロールバー。ThemeProvider がCSS変数にし、global.css がそれを読む */
  scrollbar: {
    /** 太さ（px） */
    size: number;
    /** つまみの周りの透明な縁（px）。つまみは太さからこの分だけ細く見える */
    thumbInset: number;
    /** 溝とつまみの角の丸み（px） */
    radius: number;
    light: ScrollbarColors;
    dark: ScrollbarColors;
  };
  /** 画面の枠（サイドメニュー・ヘッダー・利用者の欄） */
  frame: {
    /** サイドメニューの幅（px） */
    sidebarWidth: number;
    /** 畳んだサイドメニューの幅（px） */
    sidebarCollapsedWidth: number;
    /** 狭い画面で開くサイドメニュー（Drawer）の幅（px） */
    drawerWidth: number;
    /** Drawerの後ろの暗い幕の不透明度 */
    drawerMaskOpacity: number;
    /** サイドメニューの上のロゴの行の高さの下限（px） */
    brandRowMinHeight: number;
    /** ロゴと開閉のボタンを置く枠の大きさ（px）。畳んだときの四角の一辺と、行の高さの下限 */
    brandBoxSize: number;
    /** ロゴの画像の大きさ（px） */
    logoSize: number;
    /** 畳んだときのメニューのまとまりの印（丸）の大きさ（px） */
    groupDotSize: number;
    /** 利用者の欄の名前とメールの間（px） */
    userMenuLineGap: number;
  };
  /** 一覧管理画面 */
  list: {
    /** 短い値の列の幅（文字の大きさの何倍か） */
    shortColumnEm: number;
    /** 長い値の列の幅の下限（文字の大きさの何倍か） */
    longColumnMinEm: number;
    /** 操作の列の幅（px） */
    actionsColumnWidth: number;
    /** 絞り込みの欄（検索・選択・年月）の幅（px）。名前の長さによらずこの幅に固定し、名前（placeholder）が収まらなければ「…」で切る */
    filterWidth: number;
    /** 選択の欄の候補の一覧の幅の上限（px）。一覧は欄の幅を最小にして中身に合わせて広げ、上限を超える候補は折り返す */
    filterOptionsMaxWidth: number;
    /** 「ほかの絞り込み」のボタンのために空けておく幅（px） */
    moreFiltersReserve: number;
    /** 「ほかの絞り込み」の吹き出しの幅の上限（px） */
    filterPopoverMaxWidth: number;
    /** 「ほかの絞り込み」の吹き出しを、画面の幅からこの分（px）だけ狭くする */
    filterPopoverViewportGutter: number;
    /** 初回読み込みの仮の行（DataTableSkeleton） */
    skeleton: {
      /** 識別の列（先頭の短い列）の灰色の棒の幅の下限（px） */
      idBarMinWidth: number;
      /** 識別の列の灰色の棒の幅の上限（px） */
      idBarMaxWidth: number;
      /** 列の幅が数でないときの、識別の列の灰色の棒の幅（px） */
      idBarDefaultWidth: number;
      /** 識別の列の灰色の棒を、列の幅からこの分（px）だけ狭くする */
      idBarInset: number;
      /** ページ送りの件数の位置に出す灰色の棒の幅（px） */
      totalWidth: number;
    };
    /** 空の表の案内（DataTableEmpty） */
    empty: {
      /** 案内の幅の上限（px） */
      maxWidth: number;
      /** アイコンの下地の四角の一辺（px） */
      iconBoxSize: number;
      /** アイコンの大きさ（px） */
      iconSize: number;
      /** アイコンの線の太さ */
      iconStrokeWidth: number;
    };
  };
  /** パネル構成型の画面に共通する列幅（利用側の余白設定とは別） */
  panelLayout: {
    /** 広い画面でパネルの本文に確保する幅の下限（px） */
    preferredMinWidth: number;
  };
  /** 編集の枠 */
  panel: {
    /** パネル構成型の段と列の間（px） */
    pageGutter: number;
    /** パネル同士の間隔（px） */
    betweenPanels: number;
    /** パネル見出しと本文の間隔（px） */
    headingToBody: number;
    /** 各種操作パネルで操作の組同士を分ける間隔（px） */
    betweenActions: number;
    /** 操作や入力部品とその補足の間隔（px） */
    relatedContent: number;
    /** 横に並んだボタン同士の間隔（px）。パネルの見出しの右、画面の右上、画面の下の保存 */
    betweenButtons: number;
  };
  /** フォームの縦方向の余白（px） */
  form: {
    labelGap: number;
    itemGap: number;
  };
  /** 原子の欄（src/fields/ の TextField・RangeField など） */
  field: {
    /** 開始・終了・組に付く操作の幅の下限（px）。日付欄は曜日を含む値のために幅を取る */
    pairMinWidth: { default: number; date: number };
    /** 開始と終了の組の欄の間（antdの token の名前） */
    pairGapToken: NumericTokenName;
    /**
     * 複数行の文の欄の大きさごとの行数（最小と最大。間は文の長さで伸び縮みする）。
     * short は既定（作業内容・補足など）、long は貼り付けや長い本文を書く欄（募集要項・問い合わせの本文など）
     */
    textAreaRows: Record<TextAreaLength, { minRows: number; maxRows: number }>;
    /** 日付・月・時刻の欄の表示の形（dayjs の書式） */
    formats: { date: string; month: string; time: string };
  };
  /** 画像付きのカードから1つを選ぶ欄（ImageChoiceCards） */
  imageChoiceCards: {
    /** カード1枚の最小の幅（px）。行の幅を、この幅以上の同じ幅のカードで分ける */
    minCardWidth: number;
    /** カードの上の画像の枠の高さ（px）。画像はこの高さに収める */
    imageHeight: number;
    /** 説明の最大の行数（超えたら「…」で省く） */
    descriptionRows: number;
    /** 選んだ印と拡大の印の丸の大きさ（px） */
    checkMarkSize: number;
  };
  /** 操作の前に手順を案内するダイアログ（useGuideDialog） */
  guideDialog: {
    /** ダイアログの幅（px） */
    width: number;
  };
  /** 外枠のない画面型で、パネルを中央に並べる画面（BarePanelPage） */
  barePanelPage: {
    /** 列の幅の上限（px） */
    width: number;
  };
  /** 読み込み中の画面（LoadingView） */
  loadingView: {
    /** 読み込み中の印の周りの余白（px） */
    padding: number;
  };
  /** 必須の欄の印（requiredMark。項目名の後ろに危険の色で出す） */
  requiredMark: {
    /** 印の文字 */
    text: string;
    /** 項目名と印の間（antdの token の名前） */
    gapToken: NumericTokenName;
    /** 印の文字の大きさ（antdの token の名前） */
    fontSizeToken: NumericTokenName;
  };
};

export const DesignValuesContext = createContext<DesignValues | null>(null);

export type PanelSaveButtonType = "primary" | "default";
export const PanelSaveButtonTypeContext = createContext<PanelSaveButtonType | undefined>(undefined);

/** 誤りの画面の「ログアウト」で移る先。アプリ全体で1か所（ThemeProvider の logoutHref）から渡す */
export const LogoutHrefContext = createContext<string | undefined>(undefined);

/** ThemeProvider が設定した共通の表示設定を読む。 */
export function useDesignValues(): DesignValues {
  const values = useContext(DesignValuesContext);
  if (!values) throw new Error("useDesignValues: ThemeProvider の中で使ってください");
  return values;
}
