import { Button, DatePicker, Dropdown, Grid, Input, Select, theme } from "antd";
import type { MenuProps, TableColumnsType, TableProps } from "antd";
import dayjs from "dayjs";
import { MoreVertical } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cloneElement, isValidElement, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";
import { LoadError } from "../feedback/LoadError";
import { AddButton } from "./AddButton";
import { ACTIONS_COLUMN_PRIORITY, MANAGED_ROW_ACTIONS_KEY, useColumnKinds } from "./columnKinds";
import { DataTable } from "./DataTable";
import { rowButtonOverhang } from "./columnKinds";
import { FilterToolbar } from "./FilterToolbar";
import "./ManagedListPage.css";

export type ManagedListColumn<Row> = {
  key: string;
  label: string;
  kind: "short" | "long";
  value: (row: Row) => string | number | null | undefined;
  render?: (row: Row) => ReactNode;
  sortable?: boolean;
};

type FilterBase = {
  key: string;
  label: string;
  value: string;
  disabled?: boolean;
};

export type ManagedListFilter =
  | (FilterBase & { kind: "text" | "month" })
  | (FilterBase & {
      kind: "select";
      options: readonly { label: string; value: string }[];
      icon?: LucideIcon;
      /** 語を入れて、表示名で候補を絞れるようにする（選択肢が多い欄に使う） */
      search?: boolean;
    });

type Result<Row> = {
  rows: readonly Row[];
  total: number;
};

export type ManagedListData<Row> =
  | { status: "loading" }
  | (Result<Row> & { status: "ready" | "refreshing" })
  | {
      status: "error";
      /** 読み込めなかった理由。`what` と合わせて console.error に出す。画面は固定の文のページ全体の誤りの画面（`LoadError`） */
      error?: unknown;
      /** 読もうとしたものの名前（例: 「図書一覧」）。console.error に出す。省くと「一覧」 */
      what?: string;
    };

export type ManagedListSort = { key: string; direction: "asc" | "desc" };

export type ManagedListRowAction = {
  key: string;
  label: string;
  onSelect: () => void;
  /** 名前の左のアイコン。部品（lucide-react のアイコン）を渡すと、共通部品が文字の大きさにそろえて出す */
  icon?: LucideIcon;
  danger?: boolean;
  disabled?: boolean;
};

type SearchProps =
  | { filters?: undefined; onSearch?: undefined }
  | { filters: readonly ManagedListFilter[]; onSearch: (values: Record<string, string>) => void };

export type ManagedListPageProps<Row> = SearchProps & {
  rowKey: (row: Row) => string;
  columns: readonly ManagedListColumn<Row>[];
  data: ManagedListData<Row>;
  /** ページ送り。省くと、ページ送りを出さずにすべての行を出す（パネルの中の、件数の少ない子リストなど） */
  pagination?: { page: number; pageSize: number; onChange: (page: number, pageSize: number) => void; showSizeChanger?: boolean };
  emptyText?: string;
  sort?: { value: ManagedListSort | null; onChange: (value: ManagedListSort | null) => void };
  onAdd?: () => void;
  rowActions?: (row: Row) => readonly ManagedListRowAction[];
};

const NO_FILTERS: readonly ManagedListFilter[] = [];
const INTERACTIVE = "a, button, input, textarea, select, label, [role='button']";

type TextFilters = Record<string, { applied: string; draft: string }>;

/** 欄の名前の幅。全角1文字を文字の大きさ1つ分として数える（半角も同じに数えるため、名前は切れない） */
function filterLabelWidth(label: string, fontSize: number): number {
  return Array.from(label).length * fontSize;
}

/** 絞り込みの欄の幅。共通の幅にそろえ、名前（placeholder）が収まらないときだけ、名前・左右の余白・右端のボタン・消すボタン・アイコンの分まで広げる */
function useFilterWidth(): (filter: ManagedListFilter) => number {
  const { token } = theme.useToken();
  const width = useDesignValues().list.filterWidth;
  return (filter) => {
    const icon = filter.kind === "select" && filter.icon ? token.fontSize + token.paddingXS : 0;
    const needed = filterLabelWidth(filter.label, token.fontSize) + token.paddingSM * 2 + token.controlHeight + token.fontSize + token.paddingXS + icon;
    return Math.max(width, needed);
  };
}

function FilterControl({
  filter,
  width,
  value,
  onDraft,
  onApply,
}: {
  filter: ManagedListFilter;
  width: number;
  value: string;
  onDraft: (draft: string) => void;
  onApply: (value: string) => void;
}) {
  const { token } = theme.useToken();
  const style = { width, maxWidth: "100%" };
  const Icon = filter.kind === "select" ? filter.icon : undefined;
  // 欄の名前は3種類とも placeholder で出す。値の前に出し続けると、打った文字・選んだ値が名前の続きに読めるため
  const prefix = Icon ? <Icon size={token.fontSize} color={token.colorTextPlaceholder} aria-hidden /> : undefined;

  if (filter.kind === "select") {
    return (
      <Select
        aria-label={filter.label}
        value={value || undefined}
        options={[...filter.options]}
        disabled={filter.disabled}
        allowClear={!filter.disabled}
        showSearch={filter.search ? { optionFilterProp: "label" } : undefined}
        placeholder={filter.label}
        prefix={prefix}
        style={style}
        onChange={(next: string | undefined) => onApply(next ?? "")}
      />
    );
  }
  if (filter.kind === "month") {
    const selectedMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? dayjs(`${value}-01`) : null;
    return (
      <DatePicker
        aria-label={filter.label}
        picker="month"
        format="YYYY年M月"
        placeholder={filter.label}
        value={selectedMonth?.format("YYYY-MM") === value ? selectedMonth : null}
        disabled={filter.disabled}
        allowClear={!filter.disabled}
        style={style}
        onChange={(date) => onApply(date?.format("YYYY-MM") ?? "")}
      />
    );
  }
  return (
    <Input.Search
      aria-label={filter.label}
      placeholder={filter.label}
      allowClear={!filter.disabled}
      value={value}
      disabled={filter.disabled}
      style={style}
      onChange={(event) => onDraft(event.target.value)}
      onSearch={(term) => onApply(term.trim())}
    />
  );
}

function ListToolbar({
  filters,
  onSearch,
  onAdd,
}: {
  filters: readonly ManagedListFilter[];
  onSearch?: (values: Record<string, string>) => void;
  onAdd?: () => void;
}) {
  const [drafts, setDrafts] = useState<TextFilters>({});
  const filterWidth = useFilterWidth();
  const retainedDrafts = Object.entries(drafts).filter(([key, draft]) =>
    filters.some((filter) => filter.kind === "text" && !filter.disabled && filter.key === key && filter.value === draft.applied),
  );
  if (retainedDrafts.length !== Object.keys(drafts).length) {
    setDrafts(Object.fromEntries(retainedDrafts));
  }

  if (filters.length === 0 && !onAdd) return null;

  return (
    <FilterToolbar
      slots={filters.map((filter) => {
        const draft = Object.hasOwn(drafts, filter.key) ? drafts[filter.key] : undefined;
        const width = filterWidth(filter);
        return {
          key: filter.key,
          width,
          children: (
            <FilterControl
              filter={filter}
              width={width}
              value={filter.kind === "text" && !filter.disabled && draft?.applied === filter.value ? draft.draft : filter.value}
              onDraft={(next) => setDrafts((current) => ({
                ...current,
                [filter.key]: { applied: filter.value, draft: next },
              }))}
              onApply={(value) => onSearch?.(
                Object.fromEntries(filters.map((item) => [item.key, item === filter ? value : item.value])),
              )}
            />
          ),
        };
      })}
      actions={onAdd && <AddButton onClick={onAdd} />}
    />
  );
}

type ActionMenu = NonNullable<MenuProps["items"]>;

function rowMenuWithFocusReturn(menu: ReactNode, trigger: HTMLElement | null, close: () => void) {
  if (!isValidElement<{ onKeyDownCapture?: (event: KeyboardEvent) => void }>(menu)) return menu;
  return cloneElement(menu, {
    onKeyDownCapture(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close();
      requestAnimationFrame(() => trigger?.focus());
    },
  });
}

function RowActionButton({ items, rowLabel }: { items: ActionMenu; rowLabel: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const { token } = theme.useToken();
  if (!items.length) return null;

  return (
    <Dropdown
      autoFocus
      open={open}
      onOpenChange={setOpen}
      trigger={["click"]}
      placement="bottomRight"
      menu={{ items }}
      popupRender={(menu) => rowMenuWithFocusReturn(menu, trigger.current, () => setOpen(false))}
    >
      <Button
        ref={trigger}
        type="text"
        aria-label={`操作: ${rowLabel}`}
        aria-expanded={open}
        aria-haspopup="menu"
        icon={<MoreVertical size={token.fontSize} />}
        style={{ marginBlock: rowButtonOverhang(token), verticalAlign: "top" }}
      />
    </Dropdown>
  );
}

type ManagedRowProps = HTMLAttributes<HTMLTableRowElement> & {
  actionMenu?: ActionMenu;
  actionLabel?: string;
  narrow?: boolean;
};

function ManagedRow({ actionMenu, actionLabel, narrow, ...props }: ManagedRowProps) {
  const [open, setOpen] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const trigger = useRef<HTMLTableRowElement>(null);
  const skipPointer = useRef(false);
  if (!actionMenu?.length) return <tr {...props} />;

  function capturePointer(event: MouseEvent<HTMLTableRowElement>) {
    const target = event.target;
    const row = event.currentTarget;
    const control = target instanceof Element ? target.closest(INTERACTIVE) : null;
    skipPointer.current = !(target instanceof Node) || !row.contains(target) || Boolean(control && row.contains(control));
    if (!skipPointer.current) setKeyboard(false);
  }

  return (
    <Dropdown
      autoFocus
      menu={{ items: actionMenu }}
      popupRender={(menu) => rowMenuWithFocusReturn(menu, trigger.current, () => setOpen(false))}
      trigger={keyboard ? ["click"] : ["click", "contextMenu"]}
      open={open}
      onOpenChange={(next) => {
        if (!next || !skipPointer.current) setOpen(next);
      }}
    >
      <tr
        {...props}
        ref={trigger}
        tabIndex={narrow ? 0 : -1}
        aria-label={narrow ? actionLabel : undefined}
        aria-haspopup={narrow ? "menu" : undefined}
        aria-expanded={narrow ? open : undefined}
        className={`${props.className ?? ""} chainwip-managed-list__action-row`}
        onClickCapture={capturePointer}
        onContextMenuCapture={capturePointer}
        onKeyDown={(event) => {
          if (!narrow || event.target !== event.currentTarget || !["Enter", " "].includes(event.key)) return;
          event.preventDefault();
          setKeyboard(true);
          setOpen(true);
        }}
      />
    </Dropdown>
  );
}

/** Standard list management layout with controlled filters, sorting, pagination, and data. */
export function ManagedListPage<Row extends object>({
  rowKey,
  columns,
  filters = NO_FILTERS,
  onSearch,
  onAdd,
  rowActions,
  data,
  pagination,
  emptyText,
  sort,
}: ManagedListPageProps<Row>) {
  const screens = Grid.useBreakpoint();
  const { token } = theme.useToken();
  const { actionsColumnWidth } = useDesignValues().list;
  const kinds = useColumnKinds();
  const loading = data.status === "loading";
  const result = data.status === "error" || data.status === "loading" ? undefined : data;
  const rowMenus = new Map(result?.rows.map((row) => {
    const key = rowKey(row);
    const first = columns[0]?.value(row);
    const items: ActionMenu = rowActions?.(row).map(({ key: id, label, icon: Icon, danger, disabled, onSelect }) => ({
      key: id, label, icon: Icon && <Icon size={token.fontSize} />, danger, disabled, onClick: onSelect,
    })) ?? [];
    return [key, { items, rowLabel: first == null || first === "" ? key : String(first) }];
  }));

  const tableColumns: TableColumnsType<Row> = columns.map((column) => ({
    ...kinds[column.kind],
    key: column.key,
    title: column.label,
    ...(column.sortable && sort ? {
      sorter: true,
      sortDirections: ["ascend", "descend", "ascend"] as const,
      sortOrder: sort.value?.key === column.key ? (sort.value.direction === "asc" ? "ascend" : "descend") : null,
    } : {}),
    render: (_, row) => column.render?.(row) ?? column.value(row) ?? "—",
  }));

  if (rowActions) {
    tableColumns.push({
      key: MANAGED_ROW_ACTIONS_KEY,
      title: "操作",
      ...ACTIONS_COLUMN_PRIORITY,
      width: actionsColumnWidth,
      render: (_, row) => {
        const menu = rowMenus.get(rowKey(row));
        return menu && <RowActionButton {...menu} />;
      },
    });
  }

  const onTableChange: TableProps<Row>["onChange"] = (_, __, next, details) => {
    if (!sort || details.action !== "sort") return;
    const selected = Array.isArray(next) ? next[0] : next;
    sort.onChange(selected.order && typeof selected.columnKey === "string"
      ? { key: selected.columnKey, direction: selected.order === "ascend" ? "asc" : "desc" }
      : null);
  };
  const refreshing = data.status === "refreshing";
  // 読めなかったときは、絞り込みの行と表を出さず、ページ全体を誤りの画面にする（DESIGN_PRINCIPLES.md の7）
  if (data.status === "error") return <LoadError error={data.error ?? new Error("")} what={data.what ?? "一覧"} />;

  return (
    // 絞り込みの行と表の間は antd の marginMD
    <section aria-label="一覧管理" className="chainwip-managed-list" data-screen-type="list" style={{ gap: token.marginMD }}>
      <ListToolbar filters={filters} onSearch={onSearch} onAdd={onAdd} />
      <div role="status" className="chainwip-managed-list__status">
        {loading ? "一覧を読み込み中です" : refreshing ? "一覧を更新中です" : ""}
      </div>
      <DataTable<Row>
          rowKey={rowKey}
          columns={tableColumns}
          dataSource={result?.rows}
          loading={loading}
          aria-busy={refreshing}
          locale={emptyText === undefined ? undefined : { emptyText }}
          pagination={result && pagination && (result.total > pagination.pageSize || pagination.page > 1) ? {
            total: result.total,
            current: pagination.page,
            pageSize: pagination.pageSize,
            showSizeChanger: pagination.showSizeChanger ?? false,
            showTotal: pagination.showSizeChanger ? (total) => `${total}件` : undefined,
            onChange: pagination.onChange,
          } : false}
          size="small"
          tableLayout="fixed"
          components={rowActions ? { body: { row: ManagedRow } } : undefined}
          onRow={rowMenus.size && rowActions ? (row) => {
            const menu = rowMenus.get(rowKey(row));
            const rowProps: ManagedRowProps = {
              actionMenu: menu?.items,
              actionLabel: menu && `操作: ${menu.rowLabel}`,
              narrow: screens.md === false,
            };
            return rowProps;
          } : undefined}
          onChange={onTableChange}
        />
    </section>
  );
}
