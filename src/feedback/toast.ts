// 画面の上部に出す短い知らせ（成功・誤り・案内・注意・途中）。上部の知らせはすべてここから出す。
// 見た目・出る位置・出ている時間は antd の message の既定のまま。antdの App の中で使う（App.useApp の message を使うため）
import { App } from "antd";
import { useMemo } from "react";

/** 知らせの種類。色とアイコンが決まる */
export type ToastKind = "success" | "error" | "info" | "warning" | "loading";

export type ToastOptions = {
  /** 同じ key の前の知らせを置き換える。途中の知らせを終わりの知らせに置き換えるときなどに使う */
  key?: string;
  /** 出す秒数。0 は閉じるまで消えない。なければ antd の既定 */
  duration?: number;
};

/** 上部の知らせを出す関数。どれも何も返さない（返り値を待つと、知らせが閉じるまで操作が終わらないため） */
export type Toast = Record<ToastKind, (text: string, options?: ToastOptions) => void> & {
  /** key の知らせを閉じる */
  close: (key: string) => void;
};

/** 上部の知らせを出す関数を返す。ダイアログで出す文は useNotice を使う */
export function useToast(): Toast {
  const { message } = App.useApp();
  return useMemo(() => {
    const show = (type: ToastKind) => (text: string, { key, duration }: ToastOptions = {}) => {
      void message.open({
        type,
        content: text,
        ...(key !== undefined ? { key } : {}),
        ...(duration !== undefined ? { duration } : {}),
      });
    };
    return {
      success: show("success"),
      error: show("error"),
      info: show("info"),
      warning: show("warning"),
      loading: show("loading"),
      close: (key: string) => message.destroy(key),
    };
  }, [message]);
}
