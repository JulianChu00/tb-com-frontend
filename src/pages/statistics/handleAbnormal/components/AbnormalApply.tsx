import { Button, Checkbox, Col, Form, Input, Modal, Row, Select } from 'antd';
import React from 'react';
const titleStyle: React.CSSProperties = { background: '#eee', padding: '8px' };
const itemStyle: React.CSSProperties = { padding: '0 8px' };

const AbnormalApply = ({ applyModalOpen, setApplyModalOpen }: any) => {
  const handleOk = () => {
    setApplyModalOpen(false);
  };

  const handleCancel = () => {
    setApplyModalOpen(false);
  };
  const onFinish = (values: any) => {
    console.log('Finish:', values);
  };
  return (
    <Modal
      title="单据异常处理申请"
      width={1000}
      maskClosable={false}
      visible={applyModalOpen}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Form name="basic" layout="inline" onFinish={onFinish} autoComplete="off">
        <Form.Item
          label="单据类型"
          name="docType"
          rules={[{ required: true, message: '请选择单据类型' }]}
        >
          <Select
            style={{ width: 120 }}
            options={[
              {
                value: 'order',
                label: '订单',
              },
              {
                value: 'transport',
                label: '运输单',
              },
            ]}
          />
        </Form.Item>

        <Form.Item
          label="单据号"
          name="docNo"
          rules={[{ required: true, message: '请输入单据号' }]}
        >
          <Input />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">
            查询单据
          </Button>
        </Form.Item>
      </Form>
      <>
        <Row gutter={[0, 10]}>
          <Col className="gutter-row" span={8}>
            <div style={titleStyle}>允许修改项</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={titleStyle}>当前值</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={titleStyle}>修改值</div>
          </Col>

          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>业务类型</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>生猪转运</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <Input placeholder="请输入" />
          </Col>

          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>装货场</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>生猪转运</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <Input placeholder="请输入" />
          </Col>

          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>卸货场</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>生猪转运</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <Input placeholder="请输入" />
          </Col>

          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>装货时间</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>生猪转运</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <Input placeholder="请输入" />
          </Col>

          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>订单运费归属</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>生猪转运</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <Input placeholder="请输入" />
          </Col>

          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>归属大区</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>生猪转运</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <Input placeholder="请输入" />
          </Col>

          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>备注说明（订单）</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <div style={itemStyle}>生猪转运</div>
          </Col>
          <Col className="gutter-row" span={8}>
            <Input placeholder="请输入" />
          </Col>
        </Row>
      </>
    </Modal>
  );
};

export default AbnormalApply;
