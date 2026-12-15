// 誤りの系の結果の画面を、外枠（AppShell・BareShell）ごと置き換えて出すための口。
// 外枠が PageErrorFrame で中身を包み、中の ResultView が誤りを知らせたら、中身を隠して誤りの画面だけを出す（URL は変えない）。
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

type PageErrorFrameValue = {
  /** 誤りを知らせ、戻り値で取り下げる */
  report: (id: symbol) => () => void;
  /** 先に知らせた誤り。この誤りの画面だけを出す */
  active: symbol | undefined;
  /** 誤りの画面を描く場所 */
  slot: HTMLElement | null;
};

const PageErrorFrameContext = createContext<PageErrorFrameValue | null>(null);

/** 外枠の中か。外なら null */
export function usePageErrorFrame(): PageErrorFrameValue | null {
  return useContext(PageErrorFrameContext);
}

/** 中身を包む。誤りの間は、中身を描いたまま（誤りを知らせた部品を残すため）隠し、誤りの画面だけを出す */
export function PageErrorFrame({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<readonly symbol[]>([]);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const report = useCallback((id: symbol) => {
    setIds((prev) => [...prev, id]);
    return () => setIds((prev) => prev.filter((x) => x !== id));
  }, []);
  const active = ids[0];
  const value = useMemo(() => ({ report, active, slot }), [report, active, slot]);
  return (
    <PageErrorFrameContext.Provider value={value}>
      <div ref={setSlot} data-page-error="" style={active ? undefined : { display: "none" }} />
      <div style={{ display: active ? "none" : "contents" }}>{children}</div>
    </PageErrorFrameContext.Provider>
  );
}
