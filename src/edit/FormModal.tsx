import { Form, Modal } from "antd";
import type { FormInstance } from "antd/es/form";
import type { ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";

export type BaseFormModalProps<TValues> = {
  open: boolean;
  title: ReactNode;
  okText: ReactNode;
  cancelText: ReactNode;
  form: FormInstance<TValues>;
  confirmLoading?: boolean;
  /** 閉じている間も欄を作っておく。閉じたまま書きかけの値を form から読むときに付ける */
  forceRender?: boolean;
  onCancel: () => void;
  onFinish: (values: TValues) => void;
  children: ReactNode;
};

export function BaseFormModal<TValues>({
  open,
  title,
  okText,
  cancelText,
  form,
  confirmLoading,
  forceRender,
  onCancel,
  onFinish,
  children,
}: BaseFormModalProps<TValues>) {
  const { headingToBody } = useDesignValues().panel;

  return (
    <Modal
      centered
      title={title}
      open={open}
      okText={okText}
      cancelText={cancelText}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={confirmLoading}
      forceRender={forceRender}
      // 題から最初の欄までは、パネルの見出しと本文の間（headingToBody）と同じにする。antd の題の下の余白は消し、本文の上の余白だけで取る
      styles={{
        header: { marginBottom: 0 },
        body: { paddingTop: headingToBody },
      }}
    >
      <Form form={form} layout="vertical" scrollToFirstError onFinish={onFinish}>
        {children}
      </Form>
    </Modal>
  );
}
