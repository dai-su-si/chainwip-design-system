// 誤りの系の画面（読み込めなかった・見つからない・続けられない）の部品。口は題と補足の2つだけにし、
// 外枠（メニューのない BareShell の center）・中央寄せ・文字の大きさと色・余白・操作「ホーム」は部品が持つ（DESIGN_PRINCIPLES.md の4「結果の画面」）。
import { Button, Result } from "antd";
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BareShell, useInCenteredBareShell } from "../layout/BareShell";
import { usePageErrorFrame } from "./pageError";

/** 「ホーム」で移る先。ルーターに依らず、ページごと移る */
const HOME_HREF = "/";

export type ErrorViewProps = {
  /** 題。「〜できませんでした」などの1文。具体的な原因（HTTP の番号など）は書かない */
  title: string;
  /** 補足。次に取れる操作を1文で */
  description: string;
};

/**
 * 誤りの系の画面。アイコンを出さず、メニューのない外枠の中央に、題・補足・「ホーム」だけを出す。
 * AppShell や BareShell の中で出すと、外枠ごと置き換える（URL は変えない）。外枠の外では、その場に外枠ごと出す。
 */
export function ErrorView({ title, description }: ErrorViewProps) {
  const frame = usePageErrorFrame();
  const inCentered = useInCenteredBareShell();
  const [id] = useState(() => Symbol("error-view"));
  const report = inCentered ? undefined : frame?.report;
  // 描く前に外枠を隠し、メニューのある画面が一瞬も見えないようにする
  useLayoutEffect(() => report?.(id), [report, id]);

  // 文字の大きさ・色・余白は antd の Result の既定（題 fontSizeHeading3・colorTextHeading、補足 fontSize・colorTextDescription、操作の上 paddingLG）
  const body = (
    <Result
      data-error-view=""
      icon={null}
      title={title}
      subTitle={description}
      extra={
        <Button type="primary" onClick={() => window.location.assign(HOME_HREF)}>
          ホーム
        </Button>
      }
    />
  );
  if (inCentered) return body;
  if (!frame) return <BareShell center>{body}</BareShell>;
  return frame.active === id && frame.slot ? createPortal(<BareShell center>{body}</BareShell>, frame.slot) : null;
}
