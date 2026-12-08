import { Flex, Tag, theme } from "antd";
import type { TagProps } from "antd";
import type { ReactNode } from "react";

/**
 * 一覧の中の区分・状態の札。入力欄（TagCloudField・WordListField）で選んだタグと同じ見た目（antd の Tag の filled。薄い背景・枠線なし）で、×だけがない。
 * antd の Tag と Select の選んだ項目で違う、色なしの背景（colorFillSecondary）と文字の大きさ（fontSize）だけを、Select と同じトークンにそろえる。
 * 色は区別に要るときだけ付ける（例: 「進行中」の状態だけに色を付ける）。色を付けた札は filled の色のまま。
 * wrap を付けると、長い文字を列の幅で折り返す（既定は1行のまま）。
 */
export function PillTag({
  color,
  wrap = false,
  children,
}: {
  color?: TagProps["color"];
  wrap?: boolean;
  children: ReactNode;
}) {
  const { token } = theme.useToken();
  return (
    <Tag
      variant="filled"
      color={color}
      styles={{
        root: {
          fontSize: token.fontSize,
          ...(color === undefined ? { background: token.colorFillSecondary } : {}),
          ...(wrap ? { whiteSpace: "normal", maxWidth: "100%" } : {}),
        },
      }}
    >
      {children}
    </Tag>
  );
}

/** PillTagList に渡す札1つ。key は並びの中で重ならない値（選択肢の value など） */
export type PillTagItem = { key: string; label: ReactNode };

/**
 * 札（PillTag）の並び。タグクラウドの欄（TagCloud）で選んだタグを、表のセルや詳細に表示だけするときに使う。
 */
export function PillTagList({ items }: { items: readonly PillTagItem[] }) {
  const { token } = theme.useToken();
  return (
    <Flex wrap gap={token.marginXXS}>
      {items.map((t) => (
        <PillTag key={t.key} wrap>
          {t.label}
        </PillTag>
      ))}
    </Flex>
  );
}
