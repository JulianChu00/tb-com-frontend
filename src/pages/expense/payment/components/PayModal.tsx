import React from 'react';
import { Button, Form, Modal, Row, Col, Input, Space } from 'antd';
export default function PayModal(props: any) {
  const { payModalVisible, setPayModalVisible } = props;
  const handleOk = () => {
    handleCancel();
  };
  const handleCancel = () => {
    setPayModalVisible(false);
  };
  const onFinish = (values: any) => {
    console.log('Success:', values);
  };
  return (
    <Modal
      title="提交OA付款申请"
      visible={payModalVisible}
      onOk={handleOk}
      onCancel={handleCancel}
      footer={null}
    >
      <p>是否确认为选择的付款申请单自动提交OA申请？</p>
      <Form
        name="basic"
        onFinish={onFinish}
        autoComplete="off"
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 18 }}
      >
        <Form.Item label="税额" name="shuie" rules={[{ required: true, message: '请输入税额' }]}>
          <Input placeholder="请输入税额" />
        </Form.Item>
        <Form.Item label="附言" name="fuyan" rules={[{ required: true, message: '请输入附言' }]}>
          <Input placeholder="请输入附言" />
        </Form.Item>
        <Form.Item label="申请事由" name="sqsy">
          <Input.TextArea showCount maxLength={500} placeholder="请输入申请事由" />
          <span style={{ color: 'red' }}>*此处输入的信息会带入到OA付款申请单中</span>
        </Form.Item>
        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Space>
            <Button onClick={handleCancel}>取消</Button>
            <Button type="primary" htmlType="submit">
              确认
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
}
