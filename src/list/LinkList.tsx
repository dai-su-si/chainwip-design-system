import { PanelNote } from "../edit/PanelNote";
import { DataTable } from "./DataTable";
import { useColumnKinds } from "./columnKinds";
import { rowOpenColumn } from "./rowOpenColumn";

/** 押せる行のリストの1行 */
export type LinkListItem = {
  /** リストの中で一意なキー */
  key: string;
  /** 行に出す文 */
  text: string;
  /** 行か右端の「＞」を押したとき */
  onClick: () => void;
};

export type LinkListProps = {
  items: readonly LinkListItem[];
  /** 行がないときに出す文（薄い色） */
  empty: string;
  /** 右端の「＞」の読み上げの名前（開く先の名前） */
  openLabel: string;
};

/**
 * 押せる行のリスト。見出しのない小さい表で1行に1つの文を出し、行を押しても右端の「＞」を押しても開く。
 * 行がないときは、表を出さず、empty の文だけを薄い色で出す。
 */
export function LinkList({ items, empty, openLabel }: LinkListProps) {
  const kind = useColumnKinds();
  if (items.length === 0) return <PanelNote>{empty}</PanelNote>;
  const columns = [
    { ...kind.long, key: "text", render: (_: unknown, item: LinkListItem) => item.text },
    rowOpenColumn((item: LinkListItem) => item.onClick(), openLabel),
  ];
  return (
    <DataTable<LinkListItem>
      rowKey="key"
      columns={columns}
      dataSource={[...items]}
      showHeader={false}
      size="small"
      pagination={false}
      onRow={(item) => ({ onClick: item.onClick })}
    />
  );
}
