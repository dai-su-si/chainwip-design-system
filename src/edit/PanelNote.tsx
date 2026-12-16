import { theme } from "antd";
import type { ReactNode } from "react";

export type PanelNoteProps = {
  /** 文。段落や箇条書き（p・ul）を並べてもよい */
  children: ReactNode;
};

/**
 * パネルの本文の、説明と補足の文。本文の値と見分けるため、薄い色（colorTextSecondary）で出す。
 * パネルの本文の直下に置くと欄と欄の間と同じ下の余白を持ち、Flex や欄の値の中では余白を持たない。
 */
export function PanelNote({ children }: PanelNoteProps) {
  const { token } = theme.useToken();
  return (
    <div data-panel-note="" style={{ color: token.colorTextSecondary }}>
      {children}
    </div>
  );
}
