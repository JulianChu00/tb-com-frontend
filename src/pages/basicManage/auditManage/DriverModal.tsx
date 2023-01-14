import React from 'react';
import { Modal, Form, Row, Col, Input, Image } from 'antd';

export default function CarrierModal(props: any) {
  const { handleCancel, driverModalVisible, editItem } = props;
  const [form] = Form.useForm();
  return (
    <Modal
      title="审核内容详情"
      visible={driverModalVisible}
      footer={null}
      width={1000}
      onCancel={handleCancel}
    >
      <Form
        labelCol={{
          span: 6,
        }}
        wrapperCol={{
          span: 16,
        }}
        labelAlign="right"
        labelWrap
        initialValues={{
          ...editItem,
        }}
        form={form}
        disabled={true}
      >
        <Row>
          <Col span={12}>
            <Form.Item label="姓名" name="name">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="手机号" name="phone">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="身份证号" name="idCard">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="出生日期" name="birth">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="所属公司" name="company">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="服务业务类型" name="businessTypeList">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="隶属关系" name="relations">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="驾龄" name="driverTime">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="籍贯" name="place">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="账号类型" name="userTypeValue">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="照片" name="pictureFileId">
              {editItem.pictureFileId ? (
                <Image
                  width={150}
                  src={`/logistics/fileUploadBase/preview?id=${editItem.pictureFileId}`}
                />
              ) : (
                ''
              )}
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
