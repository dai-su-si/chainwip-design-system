// 一覧の行の「編集」と「削除」。名前・アイコン・危険の色・確認は、どのアプリのどの一覧でも同じにする。
import { Pencil, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { useConfirmDanger } from "../feedback/dialogs";
import type { DeleteConfirm } from "../feedback/dialogs";
import type { ManagedListRowAction } from "./ManagedListPage";

export type StandardRowActions = {
  /** 行の「編集」（鉛筆） */
  edit: (onSelect: () => void) => ManagedListRowAction;
  /** 行の「削除」（ごみ箱・危険の色）。押すと確認を開き、確認の「削除」で onOk を呼ぶ */
  remove: (confirm: DeleteConfirm, onOk: () => void) => ManagedListRowAction;
  /** 確認の前に利用側の判定が要る「削除」。押したときは onSelect だけを呼び、確認は利用側が `useConfirmDanger` で開く */
  removeAfterCheck: (onSelect: () => void) => ManagedListRowAction;
};

/** `ManagedListPage` の `rowActions` の中で使う、行の「編集」と「削除」を作る関数 */
export function useStandardRowActions(): StandardRowActions {
  const confirmDanger = useConfirmDanger();
  return useMemo(() => {
    const removeAfterCheck = (onSelect: () => void): ManagedListRowAction => ({
      key: "delete",
      icon: Trash2,
      label: "削除",
      danger: true,
      onSelect,
    });
    return {
      edit: (onSelect) => ({ key: "edit", icon: Pencil, label: "編集", onSelect }),
      remove: (confirm, onOk) => removeAfterCheck(() => confirmDanger({ ...confirm, okText: "削除" }, onOk)),
      removeAfterCheck,
    };
  }, [confirmDanger]);
}
