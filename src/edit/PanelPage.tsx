import { Button, Col, Flex, Row, theme } from "antd";
import type { ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";

/** 画面が持つパネルの種類。`wide` は列が多い・セルの中身が長いなど、幅が要る情報量の大きいパネルを持つ画面。 */
export type PanelPageContent = "standard" | "wide";

/** 画面のすべてのパネルの値をまとめて保存する画面の、最後のパネルの下の「保存」と「キャンセル」 */
export type PageSave = {
  /** 保存の処理中。「保存」を処理中にし、繰り返しの実行を止める */
  saving?: boolean;
  /** 「保存」を押したとき（例: フォームの submit）。送信のボタンにはしない */
  onSave: () => void;
  /** 「キャンセル」を押したとき。省くと「キャンセル」を置かない */
  onCancel?: () => void;
};

export type PanelPageProps = {
  children: ReactNode;
  panels?: PanelPageContent;
  /** 画面のすべてのパネルの値をまとめて保存する画面だけに渡す。パネルごとに保存する画面は `HeadedCard.extra` の `PanelSaveButton` を使う */
  save?: PageSave;
};

/** パネル構成型の画面枠。操作は各パネルが持ち、画面全体の保存だけを最後のパネルの下に置く。 */
export function PanelPage({ children, panels = "standard", save }: PanelPageProps) {
  const { token } = theme.useToken();
  const { panel: { pageGutter, betweenPanels }, panelLayout: { preferredMinWidth } } = useDesignValues();
  // Col の幅には左右の gutter が含まれるため、本文に確保する幅に加える。幅が要るパネルを持つ画面はコンテンツ幅を使う。
  const columnWidth = panels === "wide" ? "100%" : `max(min(100%, ${preferredMinWidth + pageGutter}px), 66.6666667%)`;
  return (
    <Row data-screen-type="panels" data-panels={panels} gutter={[pageGutter, pageGutter]}>
      <Col style={{ flex: "0 0 auto", width: columnWidth }}>
        <Flex data-panel-column="" vertical gap={betweenPanels}>
          {children}
          {save ? (
            // 押したときだけ保存する。送信のボタンにすると、欄で Enter を押したときに途中のまま保存されるため
            <Flex data-page-save="" gap={token.marginSM}>
              <Button type="primary" loading={save.saving} aria-busy={save.saving || undefined} onClick={save.saving ? undefined : save.onSave}>
                保存
              </Button>
              {save.onCancel ? <Button onClick={save.onCancel}>キャンセル</Button> : null}
            </Flex>
          ) : null}
        </Flex>
      </Col>
    </Row>
  );
}
