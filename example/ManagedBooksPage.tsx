import { Form } from "antd";
import { BookOpen } from "lucide-react";
import { useState } from "react";
import { BaseFormModal, ManagedListPage, TextField, useStandardRowActions } from "chainwip-design-system";
import type { ManagedListColumn, ManagedListData, ManagedListFilter, ManagedListSort } from "chainwip-design-system";
import { BOOK_STATUSES, EMPTY_BOOK, genreLabel, INITIAL_BOOKS } from "./books";
import type { Book, BookInput } from "./books";

const PAGE_SIZE = 5;
const COLLATOR = new Intl.Collator("ja", { numeric: true });
const COLUMNS: readonly ManagedListColumn<Book>[] = [
  { key: "id", label: "書籍番号", kind: "short", value: (book) => book.id.toUpperCase().slice(0, 8), sortable: true },
  { key: "title", label: "書名", kind: "long", value: (book) => book.title, sortable: true },
  { key: "status", label: "状態", kind: "short", value: (book) => book.status },
  { key: "genres", label: "分野", kind: "short", value: (book) => book.genres.map(genreLabel).join("、") },
  { key: "note", label: "備考", kind: "long", value: (book) => book.note },
];

const WIDE_COLUMNS: readonly ManagedListColumn<Book>[] = [
  ...COLUMNS,
  { key: "collection", label: "所蔵館", kind: "long", value: () => "中央図書館 本館 一般閲覧室" },
];
const WIDE_BOOKS = INITIAL_BOOKS.map((book) => ({
  ...book,
  title: `${book.title} ― はじめて学ぶ人のための図鑑と実践ガイド 増補改訂版`,
  note: book.note || "取り置き期限と返却予定を、受付時に図書館の窓口で確認してください。",
}));
// 検索欄の状態ごとの見え方（MANAGED_LIST.md）を確かめる例。分類は日本十進分類法の類の名前で、長い候補を含む
const SUBJECTS = [
  "総記（図書館・図書・百科事典・一般論文集・逐次刊行物・団体・ジャーナリズム・叢書）",
  "哲学（哲学・心理学・倫理学・宗教）",
  "歴史（歴史・伝記・地理）",
  "社会科学（政治・法律・経済・統計・社会・教育・風俗習慣・国防）",
  "自然科学（数学・理学・医学）",
  "技術（工学・工業・家政学）",
  "産業（農林水産業・商業・運輸・通信）",
  "芸術（美術・音楽・演劇・スポーツ・諸芸・娯楽）",
  "言語",
  "文学",
] as const;
const subjectOf = (book: Book) => SUBJECTS[INITIAL_BOOKS.findIndex((item) => item.id === book.id) % SUBJECTS.length] ?? SUBJECTS[0];
const FILTER_COLUMNS: readonly ManagedListColumn<Book>[] = [
  ...COLUMNS.filter((column) => column.key !== "note"),
  { key: "subject", label: "分類", kind: "long", value: subjectOf },
  { key: "place", label: "所蔵館・書架の場所・請求記号", kind: "long", value: () => "中央図書館 本館 一般閲覧室 B-12" },
];
const SCENARIOS = ["ready", "empty", "loading", "refreshing", "error", "wide", "filters", "filters-disabled"] as const;
type Scenario = (typeof SCENARIOS)[number];

export function ManagedBooksPage({ scenarioParam }: { scenarioParam: string | null }) {
  const scenario = SCENARIOS.find((choice) => choice === scenarioParam) ?? "ready";
  const [filters, setFilters] = useState({ title: "", status: "", month: "2026-11", subject: "", place: "" });
  const [page, setPage] = useState(1);
  const rowAction = useStandardRowActions();
  const [sort, setSort] = useState<ManagedListSort | null>(null);
  const [catalog, setCatalog] = useState(INITIAL_BOOKS);
  const [editing, setEditing] = useState<Book | "new" | null>(null);
  const [form] = Form.useForm<Pick<BookInput, "title">>();
  const books = scenario === "wide" ? WIDE_BOOKS : catalog;
  const matches = books.filter((book) =>
    book.title.includes(filters.title) &&
    (!filters.status || book.status === filters.status) &&
    (!filters.month || filters.month === "2026-11") &&
    (!filters.subject || subjectOf(book) === filters.subject) &&
    (!filters.place || "中央図書館 本館 一般閲覧室 B-12".includes(filters.place)),
  );
  const sortColumn = COLUMNS.find((column) => column.sortable && column.key === sort?.key);
  if (sortColumn) {
    const direction = sort?.direction === "desc" ? -1 : 1;
    matches.sort((left, right) => direction * COLLATOR.compare(
      String(sortColumn.value(left) ?? ""),
      String(sortColumn.value(right) ?? ""),
    ));
  }

  const result = { rows: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: matches.length };
  const scenarios: Record<Scenario, ManagedListData<Book>> = {
    ready: { status: "ready", ...result },
    empty: { status: "ready", rows: [], total: 0 },
    loading: { status: "loading" },
    refreshing: { status: "refreshing", ...result },
    error: { status: "error", error: new Error("通信が切れました"), what: "図書一覧" },
    wide: { status: "ready", ...result },
    filters: { status: "ready", ...result },
    "filters-disabled": { status: "ready", ...result },
  };
  const searchFields: ManagedListFilter[] = [
    {
      kind: "select",
      key: "status",
      label: "状態",
      value: filters.status,
      icon: BookOpen,
      options: BOOK_STATUSES.map((status) => ({ label: status, value: status })),
    },
    { kind: "month", key: "month", label: "対象月", value: filters.month },
  ];
  if (scenario === "wide") {
    searchFields.push({ kind: "text", key: "title", label: "書名を検索", value: filters.title });
  }
  const filterScenario = scenario === "filters" || scenario === "filters-disabled";
  if (filterScenario) {
    // 文字（短い名前・収まらない名前）、語で絞れる選択（長い候補）、年月を並べる。無効の例は、値を入れたまま無効にする
    const disabled = scenario === "filters-disabled";
    const fixed = (value: string, sample: string) => disabled ? sample : value;
    searchFields.splice(0, searchFields.length,
      { kind: "text", key: "title", label: "書名を検索", value: fixed(filters.title, "星"), disabled },
      {
        kind: "select",
        key: "subject",
        label: "分類",
        value: fixed(filters.subject, SUBJECTS[0]),
        options: SUBJECTS.map((subject) => ({ label: subject, value: subject })),
        search: true,
        disabled,
      },
      { kind: "month", key: "month", label: "対象月", value: filters.month, disabled },
      { kind: "text", key: "place", label: "所蔵館・書架の場所・請求記号を検索", value: fixed(filters.place, "本館"), disabled },
    );
  }

  function openForm(book: Book | "new") {
    form.setFieldsValue({ title: book === "new" ? "" : book.title });
    setEditing(book);
  }

  function saveBook({ title }: Pick<BookInput, "title">) {
    if (editing === "new") {
      const book = { ...EMPTY_BOOK, id: crypto.randomUUID(), title };
      setCatalog((current) => [book, ...current]);
      setPage(1);
    } else if (editing) {
      setCatalog((current) => current.map((book) => book.id === editing.id ? { ...book, title } : book));
    }
    setEditing(null);
  }

  return (
    <>
      <ManagedListPage
        rowKey={(book) => book.id}
        columns={scenario === "wide" ? WIDE_COLUMNS : filterScenario ? FILTER_COLUMNS : COLUMNS}
        filters={searchFields}
        onSearch={({ title = "", status = "", month = "", subject = "", place = "" }) => {
          setFilters({ title, status, month, subject, place });
          setPage(1);
        }}
        onAdd={scenario === "wide" || filterScenario ? undefined : () => openForm("new")}
        rowActions={scenario === "wide" || filterScenario ? undefined : (book) => [rowAction.edit(() => openForm(book))]}
        data={scenarios[scenario]}
        pagination={{ page, pageSize: PAGE_SIZE, onChange: setPage }}
        sort={{
          value: sort,
          onChange: (next) => {
            setSort(next);
            setPage(1);
          },
        }}
      />
      <BaseFormModal
        title={editing === "new" ? "図書の追加" : "図書の編集"}
        open={editing !== null}
        okText="保存"
        cancelText="キャンセル"
        form={form}
        forceRender
        onCancel={() => setEditing(null)}
        onFinish={saveBook}
      >
        <TextField<Pick<BookInput, "title">> label="書名" name="title" required rules={[{ required: true, whitespace: true }]} />
      </BaseFormModal>
    </>
  );
}
