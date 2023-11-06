import React from 'react';
import { Modal, Form, Row, Col, Input, Image } from 'antd';
import styles from './styles.less';

export default function CarrierModal(props: any) {
  const { handleCancel, driverModalVisible, editItem, diffObj } = props;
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
            <Form.Item
              label="姓名"
              name="name"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'name') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="手机号"
              name="phone"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'phone') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="身份证号"
              name="idCard"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'idCard') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="出生日期"
              name="birth"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'birth') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="所属公司"
              name="company"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'company') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="服务业务类型"
              name="businessTypeList"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'businessTypeList')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="隶属关系"
              name="relations"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'relations') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="驾龄"
              name="driverTime"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'driverTime') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="籍贯"
              name="place"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'place') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="账号类型"
              name="userTypeValue"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'userTypeValue') ? styles.diffKey : ''
              }
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="照片"
              name="pictureFileId"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'pictureFileId') ? styles.diffKey : ''
              }
            >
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
