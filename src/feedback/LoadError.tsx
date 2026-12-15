// 読み込めなかったときの表示。空の表や0で「ない」と見せず、ページ全体を結果の画面（誤り）にし、何を読めなかったかと理由を出す。
// パネルの中に誤りを出さない（DESIGN_PRINCIPLES.md の4「結果の画面」と7）。何を読んだか（what）は使う側が渡す。
import { ResultView } from "./ResultView";

/** 読み込みの誤りの文「{what}を読み込めませんでした（理由）。再読み込みしてください。」 */
export function loadErrorText(error: unknown, what: string): string {
  const reason = errorReason(error);
  return `${what}を読み込めませんでした${reason ? `（${reason}）` : ""}。再読み込みしてください。`;
}

/** 読み込み中に押されたときの理由。ボタンは読み込み中にせず、押したときにこの文をダイアログで出す */
export function loadingText(what: string): string {
  return `${what}を読み込み中です。読み込み終えてから、もう一度押してください。`;
}

function errorReason(error: unknown): string {
  return error instanceof Error ? error.message.replace(/。$/, "") : "";
}

export type LoadErrorProps = {
  /** null なら何も出さない（呼ぶ側が `a.error ?? b.error` を渡せるようにするため） */
  error: unknown;
  /** 読もうとしたものの名前（例: 「図書」） */
  what: string;
  /** 「ホーム」で移る先。ルーターに依らず、ページごと移る。既定は "/" */
  homeHref?: string;
};

/** 読み込みの誤り。ページ全体の結果の画面（誤り）に、題・理由・「再読み込み」「ホーム」を出す */
export function LoadError({ error, what, homeHref = "/" }: LoadErrorProps) {
  if (error == null) return null;
  const reason = errorReason(error);
  return (
    <ResultView
      status="error"
      title={`${what}を読み込めませんでした`}
      subTitle={`${reason ? `${reason}。` : ""}時間をおいて再読み込みしてください。`}
      actions={[
        { key: "reload", label: "再読み込み", primary: true, onClick: () => window.location.reload() },
        { key: "home", label: "ホーム", onClick: () => window.location.assign(homeHref) },
      ]}
    />
  );
}
