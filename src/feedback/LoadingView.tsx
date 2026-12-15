import { Flex, Spin } from "antd";
import { useDesignValues } from "../theme/designValues";

/** 読み込み中の印だけを出す画面（例: 外部サービスからの戻り先）。置いた場所に出し、外枠は置き換えない */
export function LoadingView() {
  const { padding } = useDesignValues().loadingView;
  return (
    <Flex data-loading-view="" justify="center" style={{ padding }}>
      <Spin />
    </Flex>
  );
}
