import React from 'react';
import { Modal, Form, Row, Col, Input, Select, DatePicker, Switch, Image } from 'antd';
import styles from './styles.less';
const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Option } = Select;

export default function CarrierModal(props: any) {
  const { handleCancel, carrierModalVisible, editItem } = props;
  const [form] = Form.useForm();
  return (
    <Modal
      title="审核内容详情"
      visible={carrierModalVisible}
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
            <Form.Item label="公司名称" name="carrierName">
              <Input maxLength={50} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="法人代表" name="legalPerson">
              <Input maxLength={50} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="注册时间" name="registrationTime">
              <DatePicker style={{ width: '100%' }} placeholder="" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="注册资金" name="registrationMoney">
              <Input maxLength={50} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="公司地址" name="address">
              <Input maxLength={50} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="联系电话" name="phone">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="合作状态" name="contractStatus" valuePropName="checked">
              {/* 0 进行中  1 合作终止  */}
              <Switch />
            </Form.Item>
            <div className={styles.switchStyle}>
              *合同有效期内为正常，超过有效期自动改为终止合作
            </div>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="公司资质" name="qualification">
              <Input maxLength={50} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="合同有效期" name="contractTime">
              <RangePicker style={{ width: '100%' }} placeholder="" />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            {/* <Form.Item label="营业执照" name="businessLicense">TODO:</Form.Item> */}
            <Form.Item label="营业执照" name="businessLicenseFileId">
              <Image
                width={150}
                src={`/logistics/fileUploadBase/preview?id=${editItem.businessLicenseFileId}`}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            {/* <Form.Item label="道路运输许可证" name="transportPermit"></Form.Item> */}
            <Form.Item label="道路运输许可证" name="transportPermitFileId">
              <Image
                width={150}
                src={`/logistics/fileUploadBase/preview?id=${editItem.transportPermitFileId}`}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item label="备注" name="remark" className={styles.textarea}>
              <TextArea maxLength={1000} placeholder="备注（不超过1000字）" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
