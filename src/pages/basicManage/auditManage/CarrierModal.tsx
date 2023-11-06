import React, { useState } from 'react';
import { Modal, Form, Row, Col, Input, Select, DatePicker, Switch, Image, message } from 'antd';
import styles from './styles.less';
import { getFilePath } from '@/services/Common';
import { exportFile } from '@/utils/utils';
const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Option } = Select;

export default function CarrierModal(props: any) {
  const { handleCancel, carrierModalVisible, editItem, diffObj } = props;
  const [form] = Form.useForm();
  const [businessLicenseError, setBusinessLicenseError] = useState(false);
  const [transportPermitError, setTransportPermitError] = useState(false);
  // 下载文件
  const previewFile = (fileId: string) => {
    getFilePath(fileId).then((res: any) => {
      if (res.code === 200) {
        let fileName = res.data.fileName;
        exportFile('/logistics/fileUploadBase/download', { id: fileId }, fileName);
      } else {
        message.error(res.msg || '获取文件信息失败');
      }
    });
  };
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
            <Form.Item
              label="公司名称"
              name="carrierName"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'carrierName') ? styles.diffKey : ''
              }
            >
              <Input maxLength={50} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="法人代表"
              name="legalPerson"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'legalPerson') ? styles.diffKey : ''
              }
            >
              <Input maxLength={50} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="注册时间"
              name="registrationTime"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'registrationTime')
                  ? styles.diffKey
                  : ''
              }
            >
              <DatePicker style={{ width: '100%' }} placeholder="" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="注册资金"
              name="registrationMoney"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'registrationMoney')
                  ? styles.diffKey
                  : ''
              }
            >
              <Input maxLength={50} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="公司地址"
              name="address"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'address') ? styles.diffKey : ''
              }
            >
              <Input maxLength={50} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="联系电话"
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
              label="合作状态"
              name="contractStatus"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'contractStatus')
                  ? styles.diffKey
                  : ''
              }
            >
              {/* 0 进行中  1 合作终止  2 审核中*/}
              <Switch defaultChecked={editItem.contractStatus == '0'} />
            </Form.Item>
            <div className={styles.switchStyle}>
              *合同有效期内为正常，超过有效期自动改为终止合作
            </div>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="公司资质"
              name="qualification"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'qualification') ? styles.diffKey : ''
              }
            >
              <Input maxLength={50} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="合同有效期"
              name="contractTime"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'contractStartTime') ||
                Object.prototype.hasOwnProperty.call(diffObj, 'contractEndTime')
                  ? styles.diffKey
                  : ''
              }
            >
              <RangePicker style={{ width: '100%' }} placeholder="" />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="营业执照"
              name="businessLicenseFileId"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'businessLicenseFileId')
                  ? styles.diffKey
                  : ''
              }
            >
              {editItem.businessLicenseFileId ? (
                businessLicenseError ? (
                  <span
                    onClick={() => previewFile(editItem.businessLicenseFileId)}
                    className={styles.viewDetail}
                  >
                    下载查看
                  </span>
                ) : (
                  <Image
                    width={150}
                    src={`/logistics/fileUploadBase/preview?id=${editItem.businessLicenseFileId}`}
                    onError={() => setBusinessLicenseError(true)}
                  />
                )
              ) : (
                '--'
              )}
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="道路运输许可证"
              name="transportPermitFileId"
              className={
                Object.prototype.hasOwnProperty.call(diffObj, 'transportPermitFileId')
                  ? styles.diffKey
                  : ''
              }
            >
              {editItem.transportPermitFileId ? (
                transportPermitError ? (
                  <span
                    onClick={() => previewFile(editItem.transportPermitFileId)}
                    className={styles.viewDetail}
                  >
                    下载查看
                  </span>
                ) : (
                  <Image
                    width={150}
                    src={`/logistics/fileUploadBase/preview?id=${editItem.transportPermitFileId}`}
                    onError={() => setTransportPermitError(true)}
                  />
                )
              ) : (
                '--'
              )}
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="备注"
              name="remark"
              className={`${styles.textarea}, ${
                Object.prototype.hasOwnProperty.call(diffObj, 'remark') ? styles.diffKey : ''
              }`}
            >
              <TextArea maxLength={1000} placeholder="备注（不超过1000字）" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
