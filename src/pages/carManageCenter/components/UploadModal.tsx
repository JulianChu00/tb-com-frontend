import React, { useState } from 'react';
import { Modal, Form, Upload, Button, DatePicker, Divider, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import styles from '@/pages/commonStyle.less';
import styles1 from './upload.less';
import { getModelFile } from '@/services/Logistics';
import { downloadUrl } from '@/utils/utils';

interface uploadProps {
  uploadType?: string;
  hideMonth?: boolean;
  uploadVisible: boolean;
  importLoading?: boolean;
  setUploadVisible: (val: boolean) => void;
  handleImportFile: (val: any) => void;
  configKey: string;
  accept?: string;
}
const defaultExtention = '.xls,.xlsx';
const UploadModal: React.FC<uploadProps> = (props) => {
  const {
    uploadType,
    uploadVisible,
    setUploadVisible,
    hideMonth = true,
    handleImportFile,
    importLoading,
    configKey,
    accept,
  } = props;
  const [form] = Form.useForm();
  const [downLoading, setDownLoading] = useState(false);

  const handleCancel = () => {
    setUploadVisible(false);
  };
  const onFinish = (values: any) => {
    const { month, fileList: file } = values;
    const formData = new FormData();
    formData.append('file', file[0].originFileObj);
    handleImportFile({ month: month ? month.format('YYYYMM') : null, formData });
  };
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  //   下载模板
  const handleDownload = () => {
    setDownLoading(true);
    getModelFile({ configKey })
      .then((res: any) => {
        setDownLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        downloadUrl(res.msg, '');
      })
      .catch((err) => {
        setDownLoading(false);
        message.error(err);
      });
  };
  const options = {
    beforeUpload: (file) => {
      console.log(file);
      return false;
    },
    // action: '/fileStorage/uploadFileBackId',
    name: 'file',
    listType: 'text',
    maxCount: 1,
    accept: accept || defaultExtention,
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
          <Form.Item
            label="选择月份"
            name="month"
            rules={[{ required: true, message: '请选择月份' }]}
          >
            <DatePicker picker="month" />
          </Form.Item>
        )}

        <Form.Item
          getValueFromEvent={normFile}
          name="fileList"
          label="上传文件"
          valuePropName="fileList"
          rules={[{ required: true, message: '请上传附件' }]}
        >
          <Upload {...options}>
            <Button icon={<UploadOutlined />}>上传附件</Button>
            <span className={styles1.uploadType}>
              支持扩展名：{accept || defaultExtention}表格文件
            </span>
          </Upload>
        </Form.Item>
        <Button
          className={styles1.downLoad}
          type="link"
          size="small"
          loading={downLoading}
          onClick={handleDownload}
        >
          点击下载模板
        </Button>
        <div className={styles1.uploadText}>当前页面操作时，上传成功后，若重新上传则覆盖原文件</div>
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
};
export default UploadModal;
