// 2対1の段組み（SplitPanelPage）と見出しのない特殊パネル（SpecialPanel）の例。左に貸出の受付と入口、右にお知らせ
import { Button, Flex, Typography } from "antd";
import { EntryPanel, HeadedCard, LinkList, SpecialPanel, SplitPanelPage, useNotice } from "chainwip-design-system";
import { INITIAL_BOOKS } from "./books";

const NOTICES = [
  { key: "n1", text: "年末年始は休館します。", detail: "年末年始は休館します。\n12月29日から1月3日まで、返却はブックポストへお願いします。" },
  { key: "n2", text: "新しい図書を入れました。", detail: "新しい図書を入れました。" },
];

export function HomeSamplePage({ onOpenBooks }: { onOpenBooks: () => void }) {
  const notice = useNotice();
  const onLoan = INITIAL_BOOKS.filter((book) => book.status === "貸出中").length;
  return (
    <SplitPanelPage
      main={
        <>
          <SpecialPanel>
            <Flex vertical align="center" gap="middle">
              <Typography.Text>今日の貸出 {onLoan}冊</Typography.Text>
              <Button type="primary" onClick={onOpenBooks}>貸出受付</Button>
            </Flex>
          </SpecialPanel>
          <EntryPanel text="図書を追加・編集します。" label="図書" onClick={onOpenBooks} />
        </>
      }
      side={
        <HeadedCard title="お知らせ">
          <LinkList
            items={NOTICES.map((n) => ({ key: n.key, text: n.text, onClick: () => notice.info("お知らせ", n.detail) }))}
            empty="お知らせはありません。"
            openLabel="お知らせ"
          />
        </HeadedCard>
      }
    />
  );
}
