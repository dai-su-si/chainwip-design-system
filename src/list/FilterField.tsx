// 一覧管理（ManagedListPage）の検索欄の1つ。絞り込みの行と「ほかの絞り込み」の中で同じこの部品を使う。
// 見え方は MANAGED_LIST.md の「検索欄の状態ごとの見え方」の表のとおりにし、antd の既定と違うところはこの部品（と FilterField.css）の中だけで上書きする
import { DownOutlined } from "@ant-design/icons";
import { DatePicker, Input, Select, theme } from "antd";
import dayjs from "dayjs";
import type { LucideIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useDesignValues } from "../theme/designValues";
import "./FilterField.css";

type FilterBase = {
  key: string;
  label: string;
  value: string;
  disabled?: boolean;
};

export type ManagedListFilter =
  | (FilterBase & { kind: "text" })
  | (FilterBase & { kind: "month" })
  | (FilterBase & {
      kind: "select";
      options: readonly { label: string; value: string }[];
      icon?: LucideIcon;
      /** 語を入れて、表示名で候補を絞れるようにする（選択肢が多い欄に使う） */
      search?: boolean;
    });

/** 文字の欄で、打ち終えてから自動で適用するまでの時間（ms） */
export const FILTER_APPLY_DELAY = 500;

const CLASS_NAME = "chainwip-filter-field";

type FilterFieldProps = {
  filter: ManagedListFilter;
  /** 選んだ・消した・打ち終えた値で呼ぶ。文字の欄は前後の空白を除いた値 */
  onApply: (value: string) => void;
};

/** 検索欄。消すボタンは値があるときだけ出し、無効の欄には antd が出さない。幅は共通の幅（`list.filterWidth`）に固定し、欄の名前（placeholder）が収まらなければ「…」で切る */
export function FilterField({ filter, onApply }: FilterFieldProps) {
  const { token } = theme.useToken();
  const width = useDesignValues().list.filterWidth;
  // 消すボタンと右端のアイコンの間（FilterField.css）
  const style = { width, maxWidth: "100%", "--chainwip-filter-icon-gap": `${token.marginXS}px` } as FieldStyle;
  if (filter.kind === "select") return <SelectFilter filter={filter} style={style} onApply={onApply} />;
  if (filter.kind === "month") return <MonthFilter filter={filter} style={style} onApply={onApply} />;
  return <TextFilter filter={filter} style={style} onApply={onApply} />;
}

type FieldStyle = CSSProperties & { "--chainwip-filter-icon-gap": string };
type FieldProps<F extends ManagedListFilter> = FilterFieldProps & { filter: F; style: FieldStyle };

function SelectFilter({ filter, style, onApply }: FieldProps<Extract<ManagedListFilter, { kind: "select" }>>) {
  const { token } = theme.useToken();
  const { filterOptionsMaxWidth } = useDesignValues().list;
  const Icon = filter.icon;
  // 右端のアイコンは「▽」に固定する。antd の既定は、語で絞れる欄（showSearch）を開くと右端のアイコンを替える
  const arrow = <DownOutlined />;
  return (
    <Select
      className={CLASS_NAME}
      aria-label={filter.label}
      value={filter.value || undefined}
      options={[...filter.options]}
      disabled={filter.disabled}
      allowClear
      showSearch={filter.search ? { optionFilterProp: "label", searchIcon: arrow } : undefined}
      suffixIcon={arrow}
      placeholder={filter.label}
      prefix={Icon ? <Icon size={token.fontSize} color={token.colorTextPlaceholder} aria-hidden /> : undefined}
      // 候補の一覧は、欄の幅を最小にして中身に合わせて広げ、上限を超える候補は折り返す（「…」で切らない）
      popupMatchSelectWidth={false}
      classNames={{ popup: { root: `${CLASS_NAME}__popup` } }}
      styles={{ popup: { root: { maxWidth: `min(${filterOptionsMaxWidth}px, 100vw - ${token.marginMD * 2}px)` } } }}
      style={style}
      onChange={(next: string | undefined) => onApply(next ?? "")}
    />
  );
}

function MonthFilter({ filter, style, onApply }: FieldProps<Extract<ManagedListFilter, { kind: "month" }>>) {
  const selected = /^\d{4}-(0[1-9]|1[0-2])$/.test(filter.value) ? dayjs(`${filter.value}-01`) : null;
  return (
    <DatePicker
      className={CLASS_NAME}
      aria-label={filter.label}
      picker="month"
      format="YYYY年M月"
      placeholder={filter.label}
      value={selected?.format("YYYY-MM") === filter.value ? selected : null}
      disabled={filter.disabled}
      allowClear
      style={style}
      onChange={(date) => onApply(date?.format("YYYY-MM") ?? "")}
    />
  );
}

function TextFilter({ filter, style, onApply }: FieldProps<Extract<ManagedListFilter, { kind: "text" }>>) {
  // 打っている途中の文字。親から別の値が来たら（ほかの画面から戻ったなど）、その値に替える。自分で適用した値が戻ってきたときは替えない（打ち足した分を消さないため）
  const [draft, setDraft] = useState({ seen: filter.value, text: filter.value });
  const applied = useRef(filter.value);
  const composing = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  let text = draft.text;
  if (draft.seen !== filter.value) {
    text = filter.value === applied.current ? draft.text : filter.value;
    applied.current = filter.value;
    setDraft({ seen: filter.value, text });
  }

  const apply = (next: string) => {
    clearTimeout(timer.current);
    const term = next.trim();
    if (term === applied.current) return;
    applied.current = term;
    onApply(term);
  };
  // 待っている間にほかの欄が変わっても、その時点の条件で適用するため、最新の apply を呼ぶ
  const latestApply = useRef(apply);
  useLayoutEffect(() => {
    latestApply.current = apply;
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  const schedule = (next: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latestApply.current(next), FILTER_APPLY_DELAY);
  };

  return (
    <Input
      className={CLASS_NAME}
      role="searchbox"
      aria-label={filter.label}
      placeholder={filter.label}
      allowClear
      value={filter.disabled ? filter.value : text}
      disabled={filter.disabled}
      style={style}
      onChange={(event) => {
        const next = event.target.value;
        setDraft({ seen: filter.value, text: next });
        // 日本語の変換中（確定の前）は適用しない
        if (!composing.current) schedule(next);
      }}
      onCompositionStart={() => {
        composing.current = true;
        clearTimeout(timer.current);
      }}
      onCompositionEnd={(event) => {
        composing.current = false;
        schedule(event.currentTarget.value);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || composing.current || event.nativeEvent.isComposing) return;
        apply(event.currentTarget.value);
      }}
      onBlur={(event) => {
        if (!composing.current) apply(event.currentTarget.value);
      }}
      onClear={() => apply("")}
    />
  );
}
