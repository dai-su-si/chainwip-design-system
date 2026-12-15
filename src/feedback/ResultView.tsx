import { Button, Flex, Result, Space, Spin, theme } from "antd";
import { SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";

/** 結果の画面の操作。開く先の題を名前にし、アイコンは付けない */
export type ResultAction = {
  key: string;
  label: string;
  onClick: () => void;
  /** 主の操作は青。ほかは白 */
  primary?: boolean;
};

export type ResultViewProps = {
  /** warning: 続けられない理由。error: 画面のデータを読み込めなかった。not-found: 開く画面がない。loading: 読み込み中の印だけ */
  status: "warning" | "error" | "not-found" | "loading";
  title?: ReactNode;
  subTitle?: ReactNode;
  /** 次に取れる操作。左から並べる */
  actions?: readonly ResultAction[];
};

/**
 * 結果の画面。誤り（続けられない理由・読み込みの誤り）・見つからない・読み込み中だけを出し、ほかのパネルを持たない。
 * AppShell の中でも、外枠のない画面（BareShell）の中でも使える。
 */
export function ResultView({ status, title, subTitle, actions }: ResultViewProps) {
  const { token } = theme.useToken();
  const { iconFontSizeTimes, iconStrokeWidth, loadingPadding } = useDesignValues().resultView;
  if (status === "loading")
    return (
      <Flex data-result-view="loading" justify="center" style={{ padding: loadingPadding }}>
        <Spin />
      </Flex>
    );
  const extra = actions?.length ? (
    <Space wrap size="middle">
      {actions.map((action) => (
        <Button key={action.key} type={action.primary ? "primary" : "default"} onClick={action.onClick}>
          {action.label}
        </Button>
      ))}
    </Space>
  ) : undefined;
  return (
    <Result
      data-result-view={status}
      // not-found は antd の組み込みの絵を出さず、文字の大きさの倍数のアイコンを出す
      status={status === "warning" || status === "error" ? status : undefined}
      icon={
        status === "not-found" ? (
          <SearchX size={token.fontSize * iconFontSizeTimes} strokeWidth={iconStrokeWidth} color={token.colorTextTertiary} aria-hidden />
        ) : undefined
      }
      title={title}
      subTitle={subTitle}
      extra={extra}
    />
  );
}
