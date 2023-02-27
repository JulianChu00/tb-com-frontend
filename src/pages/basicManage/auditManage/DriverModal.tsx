import React from 'react';
import { Modal, Form, Row, Col, Input, Image } from 'antd';
import styles from './styles.less';

export default function CarrierModal(props: any) {
  const { handleCancel, driverModalVisible, editItem, diffObj } = props;
  console.log('diffObj:',diffObj);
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
              className={Object.hasOwn(diffObj, 'name') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="手机号"
              name="phone"
              className={Object.hasOwn(diffObj, 'phone') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'idCard') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="出生日期"
              name="birth"
              className={Object.hasOwn(diffObj, 'birth') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'company') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="服务业务类型"
              name="businessTypeList"
              className={Object.hasOwn(diffObj, 'businessTypeList') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'relations') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="驾龄"
              name="driverTime"
              className={Object.hasOwn(diffObj, 'driverTime') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'place') ? styles.diffKey : ''}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="账号类型"
              name="userTypeValue"
              className={Object.hasOwn(diffObj, 'userTypeValue') ? styles.diffKey : ''}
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
              className={Object.hasOwn(diffObj, 'pictureFileId') ? styles.diffKey : ''}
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
