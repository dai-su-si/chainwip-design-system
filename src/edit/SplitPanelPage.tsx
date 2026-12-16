import { Col, Flex, Row } from "antd";
import type { ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";

export type SplitPanelPageProps = {
  /** 左の約2/3の列に、上から並べるパネル（例: ホームの打刻と入口） */
  main: ReactNode;
  /** 右の約1/3の列に、上から並べるパネル（例: ホームのお知らせ） */
  side: ReactNode;
};

/**
 * 左に約2/3、右に約1/3の2列にパネルを並べる画面枠（ホームなど）。1200px（antd の xl）未満は2列を縦に並べる。
 * 列の間は `pageGutter`、列の中のパネル同士の間は `betweenPanels`（PanelPage・PanelGroup と同じ）。
 */
export function SplitPanelPage({ main, side }: SplitPanelPageProps) {
  const { pageGutter, betweenPanels } = useDesignValues().panel;
  return (
    <Row data-screen-type="split-panels" gutter={[pageGutter, pageGutter]}>
      <Col data-split-main="" xs={24} xl={16}>
        <Flex vertical gap={betweenPanels}>{main}</Flex>
      </Col>
      <Col data-split-side="" xs={24} xl={8}>
        <Flex vertical gap={betweenPanels}>{side}</Flex>
      </Col>
    </Row>
  );
}
