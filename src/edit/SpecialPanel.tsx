import { Card } from "antd";
import type { ReactNode } from "react";

export type SpecialPanelProps = {
  /** 打刻など、固有の業務に必要な操作と状態 */
  children: ReactNode;
};

/**
 * 見出しを持たない特殊パネルの枠（例: ホームの打刻）。枠と内側の余白は HeadedCard と同じで、見出しだけがない。
 * 中身の並べ方は利用側が持つ（特殊パネルだけが独自の内部構成を組める。DESIGN_PRINCIPLES.md の3）
 */
export function SpecialPanel({ children }: SpecialPanelProps) {
  return <Card data-special-panel="">{children}</Card>;
}
