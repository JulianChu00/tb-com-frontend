/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-12 13:36:24
 * @LastEditTime: 2023-07-14 10:59:34
 */
import React, { useState } from 'react';
import { Button, Form, Modal, Row, Col, Input, Space } from 'antd';
const { TextArea } = Input;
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
    const { sqsy, ...rest } = values;
    // 输入的空格转成&nbsp
    // 输入的换行\n转成<br>   字符串拼接好传
    // 例如：aaa&nbsp;bbb<br>ccc
    const str = sqsy.replace(/( )/g, '&nbsp;');
    const a = str.replace(/\n/g, '<br>');
    const params = {
      ...rest,
      sqsy: a,
    };
    console.log(params, 'params');
  };
  return (
    <Modal
      title="提交OA付款申请"
      visible={payModalVisible}
      onOk={handleOk}
      onCancel={handleCancel}
      footer={null}
      width={600}
    >
      <p>是否确认为选择的付款申请单自动提交OA申请？</p>
      <Form
        name="basic"
        onFinish={onFinish}
        autoComplete="off"
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 20 }}
      >
        <Form.Item label="税额" name="shuie" rules={[{ required: true, message: '请输入税额' }]}>
          <Input placeholder="请输入税额" />
        </Form.Item>
        <Form.Item label="附言" name="fuyan" rules={[{ required: true, message: '请输入附言' }]}>
          {/* 特殊符号不能填 */}
          <Input placeholder="请输入附言" />
        </Form.Item>
        <Form.Item label="备注" name="bz" rules={[{ required: true, message: '请输入附言' }]}>
          <TextArea placeholder="请输入备注，SAP凭证抬头" autoSize={{ minRows: 2, maxRows: 6 }} />
        </Form.Item>
        <Form.Item label="申请事由" name="sqsy" rules={[{ required: true, message: '请输入附言' }]}>
          <div>
          <TextArea placeholder="请输入申请事由" autoSize={{ minRows: 4, maxRows: 6 }} maxLength={5000} showCount/>
          <span style={{ color: 'red' }}>*此处输入的信息会带入到OA付款申请单中,以上输入信息目前仅做自动填充</span>
          </div>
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
