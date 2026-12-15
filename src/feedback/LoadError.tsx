// 読み込めなかったときの表示。空の表や0で「ない」と見せず、メニューのないページ全体の誤りの画面（ErrorView）にする。
// 文はどの画面でも同じにし、何を読めなかったか（what）と理由は画面に出さず console.error に出す（DESIGN_PRINCIPLES.md の4「結果の画面」と7）。
import { useEffect } from "react";
import { ErrorView } from "./ErrorView";

/** 読めなかったときの補足。誤りの画面と知らせの文で同じにする */
const LOAD_ERROR_DESCRIPTION = "時間をおいて、開き直してください。";

/** 読み込みの誤りの文「{what}を読み込めませんでした（理由）。時間をおいて、開き直してください。」（知らせに出すとき） */
export function loadErrorText(error: unknown, what: string): string {
  const reason = error instanceof Error ? error.message.replace(/。$/, "") : "";
  return `${what}を読み込めませんでした${reason ? `（${reason}）` : ""}。${LOAD_ERROR_DESCRIPTION}`;
}

/** 読み込み中に押されたときの理由。ボタンは読み込み中にせず、押したときにこの文をダイアログで出す */
export function loadingText(what: string): string {
  return `${what}を読み込み中です。読み込み終えてから、もう一度押してください。`;
}

export type LoadErrorProps = {
  /** null なら何も出さない（呼ぶ側が `a.error ?? b.error` を渡せるようにするため） */
  error: unknown;
  /** 読もうとしたものの名前（例: 「図書」）。画面には出さず、console.error に出す */
  what: string;
};

/** 読み込みの誤り。誤りの画面（ErrorView）に固定の題と補足を渡すだけの包み */
export function LoadError({ error, what }: LoadErrorProps) {
  const failed = error != null;
  useEffect(() => {
    if (failed) console.error(`${what}を読み込めませんでした`, error);
  }, [failed, error, what]);
  if (!failed) return null;
  return <ErrorView title="情報を取得できませんでした" description={LOAD_ERROR_DESCRIPTION} />;
}
