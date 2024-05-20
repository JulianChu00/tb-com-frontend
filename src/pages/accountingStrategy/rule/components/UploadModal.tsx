/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-05-17 10:02:02
 * @LastEditTime: 2024-05-17 10:45:43
 */
import { UploadOutlined } from '@ant-design/icons';
import { Modal, Form, Upload, Button, message, Input } from 'antd';
import React, { useState } from 'react';
import styles1 from './upload.less';
import styles from '@/pages/commonStyle.less';

const { TextArea } = Input;
const accept = '.jpg,.png,.docx,.ppt,.xls,.xlsx';
export default function UploadModal(props: any) {
  const { uploadVisible, setUpdateVisible,handleSave } = props;
  const [form] = Form.useForm();
  const [importLoading, setImportLoading] = useState(false);

  const handleCancel = () => {
    setUpdateVisible(false);
  };
  const onFinish = (values: any) => {
    handleSave(values)
  };


  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  const options = {
    beforeUpload: (file) => {
      console.log(file);
      return false;
    },
    name: 'file',
    listType: 'text',
    maxCount: 1,
    accept,
  };
  return (
    <Modal
      title="上传附件"
      footer={null}
      width={600}
      visible={uploadVisible}
      onCancel={handleCancel}
    >
      <Form
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        labelAlign="right"
        labelWrap
        form={form}
        onFinish={onFinish}
      >
        <Form.Item
          getValueFromEvent={normFile}
          name="fileList"
          label="上传文件"
          valuePropName="fileList"
          rules={[{ required: true, message: '请上传附件' }]}
        >
          <Upload {...options}>
            <Button icon={<UploadOutlined />}>上传附件</Button>
            <span className={styles1.uploadType}>支持扩展名：{accept}</span>
          </Upload>
        </Form.Item>
        <Form.Item label="备注" name="remark">
          <TextArea />
        </Form.Item>
        <div className={styles.flexBox}>
          <Button onClick={handleCancel} style={{ marginRight: 5 }}>
            取消
          </Button>
          <Button loading={importLoading} type="primary" htmlType="submit">
            保存
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
