import React, { useState } from 'react';
import { Modal, Form, Upload, Button, DatePicker, Divider } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import styles from '@/pages/commonStyle.less';
import styles1 from './upload.less';

interface uploadProps {
  uploadType?: string;
  hideMonth?: boolean;
  uploadVisible: boolean;
  setUploadVisible: (val: boolean) => void;
}
const UploadModal: React.FC<uploadProps> = (props) => {
  const { uploadType, uploadVisible, setUploadVisible, hideMonth } = props;
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [file, setFile] = useState('');
  const handleCancel = () => {
    setUploadVisible(false);
  };
  const onFinish = (values: any) => {};
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  //   下载模板
  const handleDownload = () => {};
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
      forceRender //关联form
      title="导入文件"
      footer={null}
      destroyOnClose={true}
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
        {hideMonth ? (
          ''
        ) : (
          <Form.Item label="选择月份">
            <DatePicker />
          </Form.Item>
        )}

        <Form.Item
          getValueFromEvent={normFile}
          name="fileList"
          label="上传文件"
          valuePropName="fileList"
        >
          <Upload {...options}>
            <Button icon={<UploadOutlined />}>上传附件</Button>
            <span className={styles1.uploadType}>支持扩展名：xls,.xlsx表格文件</span>
          </Upload>
        </Form.Item>
        <div className={styles1.downLoad} onClick={handleDownload}>
          点击下载模板
        </div>
        <div className={styles1.uploadText}>当前页面操作时，上传成功后，若重新上传则覆盖原文件</div>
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
export default UploadModal;
