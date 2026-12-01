import { Col, Flex, Row } from "antd";
import type { ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";

/** 画面が持つパネルの種類。`wide` は列が多い・セルの中身が長いなど、幅が要る情報量の大きいパネルを持つ画面。 */
export type PanelPageContent = "standard" | "wide";

export type PanelPageProps = { children: ReactNode; panels?: PanelPageContent };

/** パネル構成型の画面枠。操作は各パネルが持つ。 */
export function PanelPage({ children, panels = "standard" }: PanelPageProps) {
  const { panel: { pageGutter, betweenPanels }, panelLayout: { preferredMinWidth } } = useDesignValues();
  // Col の幅には左右の gutter が含まれるため、本文に確保する幅に加える。幅が要るパネルを持つ画面はコンテンツ幅を使う。
  const columnWidth = panels === "wide" ? "100%" : `max(min(100%, ${preferredMinWidth + pageGutter}px), 66.6666667%)`;
  return (
    <Row data-screen-type="panels" data-panels={panels} gutter={[pageGutter, pageGutter]}>
      <Col style={{ flex: "0 0 auto", width: columnWidth }}>
        <Flex data-panel-column="" vertical gap={betweenPanels}>{children}</Flex>
      </Col>
    </Row>
  );
}
