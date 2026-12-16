import { Button, Col, Flex, Row, Typography } from "antd";
import type { ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";
import type { PageSave } from "./PanelPage";

export type BarePanelPageProps = {
  /** 画面の見出し。外枠がなくパンくずを出せないため、上の中央に出す */
  title: string;
  /** 画面のすべてのパネルの値をまとめて保存する「保存」（と「キャンセル」）。パネルの下の中央に置く */
  save: PageSave;
  children: ReactNode;
};

/**
 * 外枠のない画面型（BareShell の中）で、パネルを中央の狭い列に縦に並べる画面。
 * 上の中央に見出し、下の中央に画面全体の「保存」を置く。例: 利用者の登録の前の初回登録。
 */
export function BarePanelPage({ title, save, children }: BarePanelPageProps) {
  const { barePanelPage: { width }, panel: { betweenPanels, betweenButtons } } = useDesignValues();
  return (
    <Row data-screen-type="bare-panels" justify="center">
      <Col flex={`0 1 ${width}px`}>
        <Flex vertical gap={betweenPanels}>
          <Flex justify="center">
            {/* 見出しの下は、パネル同士の間（betweenPanels）だけにする（antd の見出しの下の余白を足さない） */}
            <Typography.Title level={4} style={{ margin: 0 }}>{title}</Typography.Title>
          </Flex>
          {children}
          {/* 押したときだけ保存する。送信のボタンにすると、欄で Enter を押したときに途中のまま保存されるため */}
          <Flex data-page-save="" justify="center" gap={betweenButtons}>
            <Button type="primary" loading={save.saving} aria-busy={save.saving || undefined} onClick={save.saving ? undefined : save.onSave}>
              保存
            </Button>
            {save.onCancel ? <Button onClick={save.onCancel}>キャンセル</Button> : null}
          </Flex>
        </Flex>
      </Col>
    </Row>
  );
}
