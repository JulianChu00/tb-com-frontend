import React, { useState, useEffect } from 'react';
import { Modal, Form, Row, Col, Input, Select, Button, message, Upload, InputNumber } from 'antd';
import styles from '@/pages/commonStyle.less';
import { UploadOutlined } from '@ant-design/icons';

interface addFromProps {
  addFormVisible: boolean;
  editItem: any;
  setEditItem: (val: any) => void;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const [form] = Form.useForm();
  const { addFormVisible, setAddFormVisible, editItem } = props;
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [file, setFile] = useState('');
  const handleCancel = () => {
    setLoading(false);
    form.resetFields(); // 清空表单
    setAddFormVisible(false);
  };

  const onFinish = (values: any) => {
    console.log(values);
  };
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  const options = {
    onRemove: (file: any) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
      setFile('');
    },
    beforeUpload: (file) => {
      setFileList([file]);
      setFile(file);

      return false;
    },
    fileList,
    name: 'file',
    listType: 'text',
  };

  return (
    <Modal
      width={800}
      forceRender //关联form
      title="修改"
      footer={null}
      destroyOnClose={true}
      visible={addFormVisible}
      onCancel={handleCancel}
    >
      <Form labelAlign="right" labelWrap form={form} onFinish={onFinish}>
        <Row>
          <Col span={12}>
            <Form.Item
              label="加油量"
              name="fuelVolume"
              rules={[{ required: true }]}
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
            >
              <InputNumber
                addonAfter="升"
                maxLength={10}
                controls={false}
                precision={2}
                style={{ width: '100%' }}
                placeholder="请输入"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="单价"
              name="unitPrice"
              rules={[{ message: '请输入单价', required: true }]}
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
            >
              <InputNumber
                addonAfter="元/升"
                maxLength={10}
                controls={false}
                precision={2}
                style={{ width: '100%' }}
                placeholder="请输入"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              label="付款方式"
              name="paymentMethod"
              rules={[{ required: true }]}
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
            >
              <Select options={[{ value: '11', label: 'sss' }]} placeholder="请选择" allowClear />
            </Form.Item>
          </Col>
          {/* 菜单没有图标 菜单1 目录0*/}
          <Col span={12}>
            <Form.Item
              label="金额"
              name="amount"
              labelCol={{ span: 6 }}
              wrapperCol={{ span: 18 }}
              rules={[{ required: true, pattern: /^\d+(\.\d{1,3})?$/ }]}
            >
              <InputNumber
                addonAfter="元"
                maxLength={100}
                controls={false}
                precision={2}
                style={{ width: '100%' }}
                placeholder="请输入"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} pull={0}>
            <Form.Item label="" name="remark" labelCol={{ span: 0 }} wrapperCol={{ span: 24 }}>
              <Input.TextArea
                style={{ width: '100%' }}
                maxLength={1000}
                showCount
                rows={4}
                allowClear
                placeholder="请输入备注，1000字以内"
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24} pull={0}>
            <div style={{ marginBottom: 14 }}>
              上传附件（支持Excel，Word，Pdf，以及常规图片格式文件，不限个数，单个文件50M以内）
            </div>
          </Col>
        </Row>
        <Row>
          <Col span={24} pull={0}>
            <Form.Item
              getValueFromEvent={normFile}
              name="fileList"
              label=""
              valuePropName="fileList"
              labelCol={{ span: 0 }}
              wrapperCol={{ span: 24 }}
            >
              <Upload {...options}>
                <Button icon={<UploadOutlined />}>上传附件</Button>
              </Upload>
            </Form.Item>
          </Col>
        </Row>

        <div className={styles.flexBox}>
          <Button onClick={handleCancel} style={{ marginRight: 5 }}>
            取消
          </Button>
          <Button loading={loading} type="primary" htmlType="submit">
            保存
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
export default AddForm;
