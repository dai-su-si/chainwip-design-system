import { Alert, Button, Card, Flex, Skeleton, theme } from "antd";
import { Children, type ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";

/** 見出しの右に置く、保存のほかの操作（例: 子リストの「追加」、親の対象の「Excel出力」） */
export type PanelAction = {
  /** パネル内で一意なキー */
  key: string;
  label: string;
  onClick: () => void;
  /** この操作だけを処理中とし、繰り返しの実行を止める */
  loading?: boolean;
};

export type HeadedCardProps = {
  title: string;
  /** 読み込み中は、見出しを残し、中身の代わりに Skeleton を出す */
  loading?: boolean;
  /** 見出しの右に、白のボタンで左から並べる操作。`extra`（保存）はその右に置く */
  actions?: readonly PanelAction[];
  /** パネル単位の「保存」（`PanelSaveButton`）など、見出しの右の端に置く操作 */
  extra?: ReactNode;
  /**
   * 条件があるときだけ本文の先頭に出す、知らせの帯（警告）。例: 別の操作の続きでこの画面が開いたときの理由。
   * 常に出す案内には使わない（大原則9）。値がないときは帯を出さない
   */
  notice?: ReactNode;
  children?: ReactNode;
};

/** 文字の見出しと本文を持つ、共通のパネル枠。 */
export function HeadedCard({ title, loading, actions, extra, notice, children }: HeadedCardProps) {
  const { token } = theme.useToken();
  const { panel: { headingToBody, betweenButtons }, form } = useDesignValues();
  // 見出しの右の操作は、ボタンが文より高い分だけ上下へ出し、見出しの行を文の高さのままにする
  const extraOverhang = (token.fontSize * token.lineHeight - token.controlHeight) / 2;
  return (
    <Card data-headed-card="">
      <Flex vertical gap={headingToBody}>
        <Flex data-panel-heading="" align="center" justify="space-between" gap={token.marginSM}>
          <h2 data-panel-title="" style={{ margin: 0, fontSize: token.fontSize, fontWeight: token.fontWeightStrong, lineHeight: token.lineHeight }}>
            {title}
          </h2>
          {actions?.length || extra ? (
            <Flex data-panel-actions="" gap={betweenButtons} style={{ marginBlock: extraOverhang }}>
              {actions?.map((action) => (
                <Button
                  key={action.key}
                  loading={action.loading}
                  aria-busy={action.loading || undefined}
                  onClick={action.loading ? undefined : action.onClick}
                >
                  {action.label}
                </Button>
              ))}
              {extra}
            </Flex>
          ) : null}
        </Flex>
        {loading || notice || Children.toArray(children).length > 0 ? (
          <div data-headed-card-body="">
            {loading ? (
              <Skeleton active />
            ) : (
              <>
                {/* 帯の下は、欄と欄の間（Form.Item の下の余白）と同じにする */}
                {notice ? <Alert data-panel-notice="" type="warning" showIcon title={notice} style={{ marginBottom: form.itemGap }} /> : null}
                {children}
              </>
            )}
          </div>
        ) : null}
      </Flex>
    </Card>
  );
}
