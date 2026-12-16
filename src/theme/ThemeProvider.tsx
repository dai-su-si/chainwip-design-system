// テーマの入口。antdの ConfigProvider（明暗のテーマのtoken）と App（message・modal を使うため）を置き、
// html の data-theme を明暗に合わせる（使う側のCSSの html[data-theme="dark"] のため）。
// 共通の表示設定を使い、ブランドの主色は primaryColor、サイドメニューの背景色は sidebarBackground で指定できる。
// 明暗の値の保存（どちらを選んだか）は使う側が持ち、darkMode で渡す。切り替えのボタンは Header にある。
// 書体のファイルの読み込み（既定の書体なら @fontsource-variable/noto-sans-jp）は使う側が行う。読み込まなければ後ろの書体になる。
import { App, ConfigProvider } from "antd";
import type { ConfigProviderProps } from "antd";
import { useEffect, useLayoutEffect, useMemo } from "react";
import type { ReactNode } from "react";
import { buildThemeConfig } from "./tokens";
import { DesignValuesContext, LogoutHrefContext, PanelSaveButtonTypeContext } from "./designValues";
import type { PanelSaveButtonType } from "./designValues";
import { resolveLayoutTokens } from "./layoutTokens";
import type { LayoutTokens } from "./layoutTokens";
import { requiredMark } from "../fields/RequiredMark";
import "./global.css";

/** サイドメニューの背景色（CSSの色の文字）。明暗ごとに渡し、渡さなかった方はページ本体の地の色（colorBgLayout）と同じ */
export type SidebarBackground = {
  light?: string;
  dark?: string;
};

const tableConfig: ConfigProviderProps["table"] = { styles: { body: { cell: { verticalAlign: "top" } } } };

export type ThemeProviderProps = {
  darkMode: boolean;
  /** ブランドの主色。省略時は Ant Design の既定色を使う */
  primaryColor?: string;
  /** サイドメニュー（Sidebar の Sider と992px未満の Drawer）の背景色。明暗ごとに指定し、省略した方はページ本体の地の色と同じ */
  sidebarBackground?: SidebarBackground;
  /** アプリ共通の列幅と余白。未指定の項目は共通の既定値を使う。 */
  layoutTokens?: LayoutTokens;
  /** パネル内の保存ボタンの共通表示。省略時は primary。 */
  panelSaveButtonType?: PanelSaveButtonType;
  /** antdのロケール（例: ja_JP）。画面の言葉は使う側が決めるため、渡してもらう */
  locale?: ConfigProviderProps["locale"];
  /** 誤りの画面（ErrorView の next="logout"）の「ログアウト」で移る先。ログアウトの仕組みは使う側が持つため、アプリ全体でここだけで渡す */
  logoutHref?: string;
  children: ReactNode;
};

export function ThemeProvider({
  darkMode,
  primaryColor,
  sidebarBackground,
  layoutTokens,
  panelSaveButtonType,
  locale,
  logoutHref,
  children,
}: ThemeProviderProps) {
  const values = useMemo(() => resolveLayoutTokens(layoutTokens), [layoutTokens]);
  const { theme, form, scrollbar } = values;
  const configProviderProps = useMemo(
    () =>
      buildThemeConfig(
        darkMode ? theme.dark : theme.light,
        form,
        darkMode,
        primaryColor,
        darkMode ? sidebarBackground?.dark : sidebarBackground?.light,
      ),
    [theme, form, darkMode, primaryColor, sidebarBackground?.light, sidebarBackground?.dark],
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // スクロールバーとフォームの欄の間の値をCSS変数にする（global.css が読む）。描く前に置くため useLayoutEffect にする
  useLayoutEffect(() => {
    const colors = darkMode ? scrollbar.dark : scrollbar.light;
    const style = document.documentElement.style;
    style.setProperty("--app-scrollbar-size", `${scrollbar.size}px`);
    style.setProperty("--app-scrollbar-thumb-inset", `${scrollbar.thumbInset}px`);
    style.setProperty("--app-scrollbar-radius", `${scrollbar.radius}px`);
    style.setProperty("--app-scrollbar-track", colors.track);
    style.setProperty("--app-scrollbar-thumb", colors.thumb);
    style.setProperty("--app-scrollbar-thumb-hover", colors.thumbHover);
    style.setProperty("--app-form-item-gap", `${form.itemGap}px`);
  }, [darkMode, scrollbar, form.itemGap]);

  return (
    <DesignValuesContext.Provider value={values}>
      {/* autoInsertSpace: 2文字の漢字のボタン（出勤・保存など）に空白が入らないようにする。
          requiredMark: 必須の印を項目名の後ろに出す
          table: 表の本文のセルは上寄せにする。行の高さが違っても1行目がそろい、行の始まりを目で追えるため */}
      <ConfigProvider
        {...configProviderProps}
        locale={locale}
        button={{ autoInsertSpace: false }}
        form={{ requiredMark }}
        table={tableConfig}
      >
        <PanelSaveButtonTypeContext.Provider value={panelSaveButtonType}>
          <LogoutHrefContext.Provider value={logoutHref}>
            <App>{children}</App>
          </LogoutHrefContext.Provider>
        </PanelSaveButtonTypeContext.Provider>
      </ConfigProvider>
    </DesignValuesContext.Provider>
  );
}
