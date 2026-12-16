// 見本を開いたときのコンソールの警告と誤りを、検査の不合格として集める。
// antd の廃止予定の口の警告（例: `suffixIcon` is deprecated）は開発時のコンソールにだけ出て、画面の見た目では気づけないため。

/** 読み込めなかった画面の見本（?state=error）で、LoadError が決まりどおりに出す console.error（DESIGN_PRINCIPLES.md の「結果の画面」） */
function isDesignedLoadError(text, url) {
  return new URL(url).searchParams.get("state") === "error" && /を読み込めませんでした/.test(text);
}

/** page のコンソールの warning・error を report に渡す */
export function watchConsole(page, report) {
  page.on("console", (message) => {
    const type = message.type();
    if (type !== "warning" && type !== "error") return;
    const text = message.text();
    if (isDesignedLoadError(text, page.url())) return;
    report({ id: `console-${type}`, message: text.split("\n")[0] });
  });
}
