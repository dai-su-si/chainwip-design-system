import { Button, Card, Flex, Typography, theme } from "antd";
import { ChevronRight } from "lucide-react";

export type EntryPanelProps = {
  /** 左に太字で出す、開く先でできることの文 */
  text: string;
  /** 右の白いボタンの名前（開く先の題） */
  label: string;
  onClick: () => void;
};

/**
 * 各種操作パネルの1行の入口の形。見出しを持たず、左に文、右に名前と「＞」の白いボタンを1行に並べる。
 * 押せるのは右のボタンだけで、枠は押せない。ホームなどで、ほかの画面への入口を並べるときに使う。
 */
export function EntryPanel({ text, label, onClick }: EntryPanelProps) {
  const { token } = theme.useToken();
  return (
    <Card data-entry-panel="">
      {/* 文とボタンは折り返さず、狭い幅でもボタンを同じ行に残す */}
      <Flex justify="space-between" align="center" gap={token.margin}>
        <Typography.Text strong>{text}</Typography.Text>
        <Button iconPlacement="end" icon={<ChevronRight size={token.fontSize} />} onClick={onClick}>
          {label}
        </Button>
      </Flex>
    </Card>
  );
}
