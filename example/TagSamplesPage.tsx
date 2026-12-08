// パネル構成型（wide）: 詳細パネル×候補の数。タグ（PillTag・PillTagList）の見た目の候補を、表のセルと状態の札で見比べる
import { Flex, Tag, Typography, theme } from "antd";
import type { TagProps } from "antd";
import type { CSSProperties, ReactNode } from "react";
import { DataTable, HeadedCard, PanelPage, PillTag, PillTagList, useColumnKinds } from "chainwip-design-system";

type Row = { id: string; name: string; tasks: readonly string[] };

const ROWS: readonly Row[] = [
  { id: "1", name: "例の利用者A", tasks: ["ソフトウェア詳細設計", "問題の調査と分析", "移行設計", "障害対応・保守支援", "ソフトウェア結合テスト"] },
  { id: "2", name: "例の利用者B", tasks: ["障害対応・保守支援", "移行設計"] },
];

/** 候補ごとのタグの指定。color は状態の札の「進行中」・強調の色。wrap は PillTag の wrap と同じ折り返し */
type Spec = {
  variant: TagProps["variant"];
  radius?: (token: ReturnType<typeof theme.useToken>["token"]) => number;
  transparent?: boolean;
  /** すべての札に付ける色（E だけ） */
  baseColor?: TagProps["color"];
};

type Candidate = { key: string; title: string; spec: string; tag?: Spec };

const CANDIDATES: readonly Candidate[] = [
  {
    key: "A",
    title: "A 標準の札（薄い背景と枠線）",
    spec: 'variant="outlined"、上書きなし（角は borderRadiusSM）',
    tag: { variant: "outlined" },
  },
  {
    key: "B",
    title: "B 今の作りの角だけを小さく（枠線だけ）",
    spec: 'variant="outlined"、styles.root で borderRadius: borderRadiusSM、background: transparent',
    tag: { variant: "outlined", radius: (token) => token.borderRadiusSM, transparent: true },
  },
  {
    key: "C",
    title: "C 枠線なし・薄い背景",
    spec: 'variant="filled"、上書きなし（角は borderRadiusSM）',
    tag: { variant: "filled" },
  },
  {
    key: "D",
    title: "D 角をさらに小さく（薄い背景と枠線）",
    spec: 'variant="outlined"、styles.root で borderRadius: 2',
    tag: { variant: "outlined", radius: () => 2 },
  },
  {
    key: "E",
    title: "E 主の色の薄い色",
    spec: 'variant="filled"、color="blue"（業務分類と「進行中」）、上書きなし（角は borderRadiusSM）',
    tag: { variant: "filled", baseColor: "blue" },
  },
  {
    key: "now",
    title: "今 今の PillTag・PillTagList",
    spec: "部品をそのまま使う（pillRadius: 9999、枠線だけ・背景なし）",
  },
];

function SampleTag({ spec, color, wrap = false, children }: { spec: Spec; color?: TagProps["color"]; wrap?: boolean; children: ReactNode }) {
  const { token } = theme.useToken();
  const root: CSSProperties = {
    ...(spec.radius ? { borderRadius: spec.radius(token) } : {}),
    ...(spec.transparent ? { background: "transparent", boxShadow: "none" } : {}),
    ...(wrap ? { whiteSpace: "normal", maxWidth: "100%" } : {}),
  };
  return (
    <Tag variant={spec.variant} color={color ?? spec.baseColor} styles={{ root }}>
      {children}
    </Tag>
  );
}

function TagList({ candidate, items }: { candidate: Candidate; items: readonly string[] }) {
  const { token } = theme.useToken();
  const spec = candidate.tag;
  if (!spec) return <PillTagList items={items.map((item) => ({ key: item, label: item }))} />;
  return (
    <Flex wrap gap={token.marginXXS}>
      {items.map((item) => (
        <SampleTag key={item} spec={spec} wrap>
          {item}
        </SampleTag>
      ))}
    </Flex>
  );
}

function StatusTag({ candidate, active, children }: { candidate: Candidate; active: boolean; children: ReactNode }) {
  const spec = candidate.tag;
  const color = active ? (spec?.baseColor ?? "processing") : undefined;
  if (!spec) return <PillTag color={color}>{children}</PillTag>;
  // 「終了」は色なし。E も「終了」だけは色を付けない
  return <SampleTag spec={{ ...spec, baseColor: active ? spec.baseColor : undefined }} color={color}>{children}</SampleTag>;
}

function CandidatePanel({ candidate }: { candidate: Candidate }) {
  const kind = useColumnKinds();
  const { token } = theme.useToken();
  return (
    <HeadedCard title={candidate.title}>
      <Flex vertical gap={token.margin}>
        <Typography.Text type="secondary">{candidate.spec}</Typography.Text>
        <DataTable<Row>
          rowKey="id"
          size="small"
          pagination={false}
          columns={[
            { ...kind.long, title: "氏名", key: "name", dataIndex: "name" },
            { ...kind.long, title: "業務分類", key: "tasks", render: (_, row) => <TagList candidate={candidate} items={row.tasks} /> },
            { ...kind.short, title: "更新日", key: "updated", render: () => "2026-12-01" },
          ]}
          dataSource={[...ROWS]}
        />
        <Flex gap={token.marginXS} align="center">
          <Typography.Text type="secondary">状態の札</Typography.Text>
          <StatusTag candidate={candidate} active>進行中</StatusTag>
          <StatusTag candidate={candidate} active={false}>終了</StatusTag>
        </Flex>
      </Flex>
    </HeadedCard>
  );
}

export function TagSamplesPage() {
  return (
    <PanelPage panels="wide">
      {CANDIDATES.map((candidate) => (
        <CandidatePanel key={candidate.key} candidate={candidate} />
      ))}
    </PanelPage>
  );
}
