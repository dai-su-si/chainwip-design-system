import { useState } from "react";
import { AppShell, ErrorView } from "chainwip-design-system";
import { useDemoNavigation } from "./navigation";
import { aboutPath, iconFor, menus, routeFor } from "./routes";

export function ExampleApp({ onToggleDarkMode }: { onToggleDarkMode: () => void }) {
  const { url, navigate } = useDemoNavigation();
  const [collapsed, setCollapsed] = useState(false);
  const toggle = () => setCollapsed((value) => !value);
  const route = routeFor(url.pathname);
  const notFoundTitle = "ページが見つかりませんでした";

  return (
    <AppShell
      sidebar={{
        menus,
        pathname: route?.path ?? "",
        onNavigate: navigate,
        iconFor,
        brandName: "図書の貸出",
        collapsed,
        setCollapsed,
        toggle,
        account: {
          user: { username: "例の利用者", email: "user@example.invalid" },
          label: "基本情報",
          selected: false,
          onOpen: () => navigate(aboutPath),
        },
      }}
      header={{
        crumbs: [{ label: route?.label ?? notFoundTitle }],
        renderLink: ({ to, style, ariaLabel, children }) => (
          <a
            href={to}
            style={style}
            aria-label={ariaLabel}
            onClick={(event) => {
              if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              navigate(to);
            }}
          >
            {children}
          </a>
        ),
        onToggleSidebar: toggle,
        onToggleDarkMode,
      }}
    >
      {route ? route.render({ url, navigate }) : <ErrorView title={notFoundTitle} description="URLが正しいかを確かめてください。" />}
    </AppShell>
  );
}
