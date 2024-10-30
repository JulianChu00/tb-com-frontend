/*
 * @fileTile:特殊结算
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-23 13:27:30
 * @LastEditTime: 2024-10-30 13:22:31
 */

import React, { useState } from 'react';
import { Modal, InputNumber, Form, Button, Space, Row, Col, Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import TextArea from 'antd/lib/input/TextArea';
import { getToken } from '@/utils/session';
interface ManualCalculationProp {
  manualCalculationVisible: boolean;
  btnLoading: boolean;
  freightList: any;
  selectRowItem: object;
  type?: string;
  setManualCalculationVisible: (val: boolean) => void;
  setSelectRowItem: (val: any) => void;
  handleManuallyModify: (val: any) => void;
}
const accept = '.jpg,.png,.docx,.pdf,.xlsx';

const ManualCalculationModal: React.FC<ManualCalculationProp> = (props) => {
  const {
    manualCalculationVisible,
    btnLoading,
    freightList,
    selectRowItem,
    setManualCalculationVisible,
    setSelectRowItem,
    handleManuallyModify,
    type,
  } = props;
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [file, setFile] = useState('');

  const handleCancel = () => {
    setManualCalculationVisible(false);
    setSelectRowItem({});
  };
  const handleFinish = (values: any) => {
    const { applyFiles, ...rest } = values;
    const attachmentIds = applyFiles?.map((val: any) => val.response?.data?.[0]?.id)?.join(';');

    if (!attachmentIds) {
      message.warn('请上传附件');
      return;
    }
    handleManuallyModify({
      ...rest,
      // total: selectRowItem.total,
      applyFiles: attachmentIds,
    });
  };
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };

  const options = {
    beforeUpload: (file) => {
      const isLt50M = file.size / 1024 / 1024 < 50;
      if (!isLt50M) {
        message.error('图片大小不超过50M!');
      }
      return isLt50M;
    },
    headers: {
      Authorization: getToken(),
    },
    name: 'files',
    maxCount: 10,
    accept,
    multiple: true,
    action: '/fileStorage/batchUploadFileId',
  };
  const getInitvalue = () => {
    let obj = {};
    for (let i = 0; i < freightList.length; i++) {
      obj[freightList[i].value] = selectRowItem[freightList[i].value];
    }
    return obj;
  };

  return (
    <Modal
      title={<span style={{ fontWeight: 'bold', color: '#007AFF' }}>特殊结算</span>}
      visible={manualCalculationVisible}
      onCancel={handleCancel}
      footer={null}
      width={900}
    >
      <Form
        form={form}
        initialValues={{
          totalMileage: selectRowItem.totalMileage,
          settlementMileage: selectRowItem.settlementMileage,
          heavyVehicleMileage: selectRowItem.heavyVehicleMileage,
          total: selectRowItem.total,
          ...getInitvalue(),
        }}
        onFinish={handleFinish}
        labelCol={{ flex: '120px' }}
      >
        <Row>
          <Col span={12}>
            <Form.Item
              label="全程里程"
              name="totalMileage"
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="KM" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="重车里程"
              name="heavyVehicleMileage"
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="KM" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="结算里程"
              name="settlementMileage"
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="KM" />
            </Form.Item>
          </Col>
          {/* <Col span={12}>
            <Form.Item
              label="租赁费（包月）"
              name="rentalFee"
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
            </Form.Item>
          </Col> */}
          {freightList.map((item) => {
            return (
              <Col span={12}>
                <Form.Item
                  rules={[{ required: true, message: '请输入' }]}
                  label={item.label}
                  name={item.value}
                >
                  <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
                </Form.Item>
              </Col>
            );
          })}
          <Col span={12}>
            <Form.Item label="合计" name="total" rules={[{ required: true, message: '请输入' }]}>
              <InputNumber style={{ width: '100%' }} precision={2} addonAfter="元" />
            </Form.Item>
          </Col>
        </Row>
        <div style={{ fontWeight: 'bolder', fontSize: 16, marginBottom: 10 }}>
          <i style={{ color: 'red' }}>*</i>特殊结算申请依据
          <span style={{ color: 'red' }}>(上传图片或文件作为申请依据)</span>
        </div>
        <Form.Item label="">
          <Form.Item
            name="applyFiles"
            valuePropName="fileList"
            getValueFromEvent={normFile}
            noStyle
            rules={[{ required: true, message: '请上传文件' }]}
          >
            <Upload.Dragger {...options}>
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">上传文件</p>
              <p className="ant-upload-hint">支持文件类型：{accept}</p>
            </Upload.Dragger>
          </Form.Item>
        </Form.Item>

        <div style={{ marginBottom: 10 }}>申请理由(选填)</div>
        <Form.Item label="" name="applyReason">
          <TextArea rows={4} showCount maxLength={200} placeholder="请输入申请理由" />
        </Form.Item>

        <Form.Item wrapperCol={{ span: 24 }} style={{ textAlign: 'center' }}>
          <Space>
            <Button onClick={handleCancel}>取消</Button>
            <Button type="primary" htmlType="submit" disabled={btnLoading} loading={btnLoading}>
              保存
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default ManualCalculationModal;
