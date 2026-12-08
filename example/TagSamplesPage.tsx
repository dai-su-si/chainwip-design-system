// パネル構成型（wide）: 詳細パネル×3。入力欄で選んだタグ（TagCloudField）と、表示のタグ（PillTagList）と、状態の札（PillTag）を同じ語で見比べる
import { Flex, Form, theme } from "antd";
import { DataTable, HeadedCard, PanelPage, PillTag, PillTagList, TagCloudField, useColumnKinds } from "chainwip-design-system";

const WORDS = ["ソフトウェア詳細設計", "問題の調査と分析", "移行設計", "障害対応・保守支援", "ソフトウェア結合テスト"] as const;

type Values = { tasks: string[] };
type Row = { id: string; name: string; tasks: readonly string[] };

const ROWS: readonly Row[] = [
  { id: "1", name: "例の利用者A", tasks: WORDS },
  { id: "2", name: "例の利用者B", tasks: ["障害対応・保守支援", "移行設計"] },
];

export function TagSamplesPage() {
  const kind = useColumnKinds();
  const { token } = theme.useToken();
  return (
    <PanelPage panels="wide">
      <Form<Values> name="tag-samples" layout="vertical" initialValues={{ tasks: [...WORDS] }}>
        <HeadedCard title="入力欄で選んだタグ">
          <TagCloudField<Values> name="tasks" label="業務分類" options={WORDS.map((w) => ({ value: w, label: w }))} />
        </HeadedCard>
      </Form>
      <HeadedCard title="表示のタグ">
        <DataTable<Row>
          rowKey="id"
          size="small"
          pagination={false}
          columns={[
            { ...kind.long, title: "氏名", key: "name", dataIndex: "name" },
            {
              ...kind.long,
              title: "業務分類",
              key: "tasks",
              render: (_, row) => <PillTagList items={row.tasks.map((t) => ({ key: t, label: t }))} />,
            },
            { ...kind.short, title: "更新日", key: "updated", render: () => "2026-12-01" },
          ]}
          dataSource={[...ROWS]}
        />
      </HeadedCard>
      <HeadedCard title="状態の札">
        <Flex gap={token.marginXS} align="center">
          <PillTag color="processing">進行中</PillTag>
          <PillTag>終了</PillTag>
        </Flex>
      </HeadedCard>
    </PanelPage>
  );
}
