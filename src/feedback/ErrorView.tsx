// 誤りの系の画面（読み込めなかった・見つからない・続けられない）の部品。口は題・補足・次の操作の種類の3つだけにし、
// 外枠（メニューのない BareShell の center）・中央寄せ・文字の大きさと色・余白・操作のボタン（名前・色・数）は部品が持つ（DESIGN_PRINCIPLES.md の4「結果の画面」）。
import { Button, Result } from "antd";
import { useContext, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BareShell, useInCenteredBareShell } from "../layout/BareShell";
import { LogoutHrefContext } from "../theme/designValues";
import { usePageErrorFrame } from "./pageError";

/** 「ホーム」で移る先。ルーターに依らず、ページごと移る */
const HOME_HREF = "/";

/** 次の操作の種類。home は「ホーム」、logout は「ログアウト」（移る先は ThemeProvider の logoutHref） */
export type ErrorViewNext = "home" | "logout";

export type ErrorViewProps = {
  /** 題。「〜できませんでした」などの1文。具体的な原因（HTTP の番号など）は書かない */
  title: string;
  /** 補足。次に取れる操作を1文で */
  description: string;
  /** 次の操作の種類。既定は "home"。ホームへ戻っても同じ画面になるとき（ログインできないなど）は "logout" */
  next?: ErrorViewNext;
};

/**
 * 誤りの系の画面。アイコンを出さず、メニューのない外枠の中央に、題・補足・次の操作のボタン1つだけを出す。
 * AppShell や BareShell の中で出すと、外枠ごと置き換える（URL は変えない）。外枠の外では、その場に外枠ごと出す。
 */
export function ErrorView({ title, description, next = "home" }: ErrorViewProps) {
  const frame = usePageErrorFrame();
  const inCentered = useInCenteredBareShell();
  const logoutHref = useContext(LogoutHrefContext);
  const [id] = useState(() => Symbol("error-view"));
  const report = inCentered ? undefined : frame?.report;
  // 描く前に外枠を隠し、メニューのある画面が一瞬も見えないようにする
  useLayoutEffect(() => report?.(id), [report, id]);

  // 移る先のないログアウトは出さない（fail fast）
  if (next === "logout" && !logoutHref)
    throw new Error('ErrorView: next="logout" には、ThemeProvider の logoutHref を渡してください');
  // 文字の大きさ・色・余白は antd の Result の既定（題 fontSizeHeading3・colorTextHeading、補足 fontSize・colorTextDescription、操作の上 paddingLG）
  const body = (
    <Result
      data-error-view=""
      icon={null}
      title={title}
      subTitle={description}
      // 名前は文字で書く（利用側が操作の名前を名前の表と照らせるように）
      extra={
        next === "logout" ? (
          <Button type="primary" onClick={() => window.location.assign(logoutHref!)}>
            ログアウト
          </Button>
        ) : (
          <Button type="primary" onClick={() => window.location.assign(HOME_HREF)}>
            ホーム
          </Button>
        )
      }
    />
  );
  if (inCentered) return body;
  if (!frame) return <BareShell center>{body}</BareShell>;
  return frame.active === id && frame.slot ? createPortal(<BareShell center>{body}</BareShell>, frame.slot) : null;
}
