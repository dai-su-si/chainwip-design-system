import { Flex, Layout, theme } from "antd";
import type { ReactNode } from "react";

export type BareShellProps = {
  children: ReactNode;
  /** 中身を画面の高さの中央に置き、画面全体を縦に動かさない（結果の画面: 404 など） */
  center?: boolean;
};

/**
 * 外枠のない画面型の枠。サイドメニューとヘッダーを出さず、背景と外側の余白だけを持つ。
 * 利用者の登録の前の画面（初回登録など）や、AppShell を出せないときの結果の画面に使う。
 */
export function BareShell({ children, center }: BareShellProps) {
  const { token } = theme.useToken();
  if (center)
    return (
      <Flex
        data-screen-type="bare"
        align="center"
        justify="center"
        style={{ height: "100dvh", padding: token.paddingXL, overflow: "hidden", boxSizing: "border-box", background: token.colorBgLayout }}
      >
        {children}
      </Flex>
    );
  return (
    <Layout data-screen-type="bare" style={{ minHeight: "100vh" }}>
      <Layout.Content style={{ padding: token.paddingLG }}>{children}</Layout.Content>
    </Layout>
  );
}
