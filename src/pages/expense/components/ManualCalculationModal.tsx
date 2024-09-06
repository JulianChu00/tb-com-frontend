/*
 * @fileTile:人工计算弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-23 13:27:30
 * @LastEditTime: 2024-09-06 10:56:58
 */

import React from 'react';
import { Modal, InputNumber, Form, Button, Space } from 'antd';
interface ManualCalculationProp {
  manualCalculationVisible: boolean;
  formLabel: string;
  formName: string;
  selectRowItem: object;
  type?: string;
  setManualCalculationVisible: (val: boolean) => void;
  setSelectRowItem: (val: any) => void;
  handleManuallyModify: (val: any) => void;
}
const ManualCalculationModal: React.FC<ManualCalculationProp> = (props) => {
  const {
    manualCalculationVisible,
    formName,
    formLabel,
    selectRowItem,
    setManualCalculationVisible,
    setSelectRowItem,
    handleManuallyModify,
    type,
  } = props;
  const [form] = Form.useForm();
  const handleCancel = () => {
    setManualCalculationVisible(false);
    setSelectRowItem({});
  };
  const handleFinish = (values: any) => {
    handleManuallyModify({
      ...values,
      total: selectRowItem.total,
    });
  };

  return (
    <Modal
      title="人工计算"
      visible={manualCalculationVisible}
      onCancel={handleCancel}
      footer={null}
    >
      <Form
        form={form}
        initialValues={{
          shuntingFee: selectRowItem.shuntingFee,
          ventingFee: selectRowItem.ventingFee,
          emptyFee: selectRowItem.emptyFee,
          rentalFee: selectRowItem.rentalFee,
          mileageFee: selectRowItem.mileageFee,
          tonnageFreight: selectRowItem.tonnageFreight,
          subsidyFee: selectRowItem.subsidyFee,
          total: selectRowItem.total,
        }}
        onFinish={handleFinish}
        labelCol={{ flex: '110px' }}
      >
        {/* 承运商生猪-公里数补贴---subsidyFee */}
        {/* 承运商饲料-吨位运费---tonnageFreight */}
        {/* 客户饲料-吨位运费---tonnageFreight */}
        {/* 客户生猪-里程运费---mileageFee */}
        {type === 'pigSettlement' ? (
          <>
            <Form.Item
              label="调车费"
              name="shuntingFee"
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
            </Form.Item>
            <Form.Item
              label="放空费"
              name="ventingFee"
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
            </Form.Item>
            <Form.Item
              label="空车费"
              name="emptyFee"
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
            </Form.Item>
          </>
        ) : (
          <></>
        )}
        <Form.Item
          label="租赁费（包月）"
          name="rentalFee"
          rules={[{ required: true, message: '请输入' }]}
        >
          <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
        </Form.Item>
        <Form.Item
          label={formLabel}
          name={formName}
          rules={[{ required: true, message: '请输入' }]}
        >
          <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
        </Form.Item>
        <Form.Item
          label="合计"
          name="specialAmount"
          rules={[{ required: true, message: '请输入' }]}
        >
          <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
        </Form.Item>
        <Form.Item style={{ color: 'red' }}>
          *Tips:若需要人工计算，请根据实际情况先在列表中输入其他费用项，再手工计算出里程运费和合计运费填入上方输入框。输入后请勿再修改其他费用项。
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Space>
            <Button type="primary" onClick={handleCancel}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              保存
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default ManualCalculationModal;
