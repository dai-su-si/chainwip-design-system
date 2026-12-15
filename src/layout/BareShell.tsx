import { Flex, Layout, theme } from "antd";
import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { PageErrorFrame } from "../feedback/pageError";

export type BareShellProps = {
  children: ReactNode;
  /** 中身を画面の高さの中央に置き、画面全体を縦に動かさない（結果の画面: 404 など） */
  center?: boolean;
};

const InCenteredBareShellContext = createContext(false);

/** 画面の高さの中央に置く BareShell の中か。中なら、結果の画面は外枠を重ねずに中身だけを出す */
export function useInCenteredBareShell(): boolean {
  return useContext(InCenteredBareShellContext);
}

/**
 * 外枠のない画面型の枠。サイドメニューとヘッダーを出さず、背景と外側の余白だけを持つ。
 * 利用者の登録の前の画面（初回登録など）に使う。誤りの画面（ErrorView）は、中で center のものを使う。
 * center でないときは、中の誤りの画面（ErrorView）が、中身ごと画面の高さの中央の画面に置き換える。
 */
export function BareShell({ children, center }: BareShellProps) {
  const { token } = theme.useToken();
  if (center)
    return (
      <InCenteredBareShellContext.Provider value>
        <Flex
          data-screen-type="bare"
          align="center"
          justify="center"
          style={{ height: "100dvh", padding: token.paddingXL, overflow: "hidden", boxSizing: "border-box", background: token.colorBgLayout }}
        >
          {children}
        </Flex>
      </InCenteredBareShellContext.Provider>
    );
  return (
    <PageErrorFrame>
      <Layout data-screen-type="bare" style={{ minHeight: "100vh" }}>
        <Layout.Content style={{ padding: token.paddingLG }}>{children}</Layout.Content>
      </Layout>
    </PageErrorFrame>
  );
}
