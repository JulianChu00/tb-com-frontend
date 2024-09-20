/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-05-17 10:02:02
 * @LastEditTime: 2024-06-06 15:19:42
 */
import { UploadOutlined } from '@ant-design/icons';
import { Modal, Form, Upload, Button, message, Input } from 'antd';
import React, { useState, useEffect } from 'react';
import styles1 from './upload.less';
import styles from '@/pages/commonStyle.less';
import { getToken } from '@/utils/session';

const { TextArea } = Input;
const accept = '.jpg,.png,.docx,.ppt,.xls,.xlsx,.jpeg';
export default function UploadModal(props: any) {
  const { uploadVisible, setUpdateVisible, handleSave, submitType, submitData } = props;
  const [form] = Form.useForm();
  const [importLoading, setImportLoading] = useState(false);
  useEffect(() => {
    if (submitData) {
      const { standardLine, standardLineFileName } = submitData;
      const fileIdList: any = standardLine ? standardLine?.split(';') : [];
      const fileNameList: any = standardLineFileName ? standardLineFileName?.split(';') : [];
      const fileList = fileIdList.map((item, index) => {
        return {
          id: item,
          name: fileNameList[index],
        };
      });
      form.setFieldsValue({
        fileList,
      });
    }
  }, []);

  const handleCancel = () => {
    setUpdateVisible(false);
  };
  const onFinish = (values: any) => {
    const { fileList, remark } = values;

    handleSave({
      files: fileList.map((item) => {
        return {
          fileName: item.name,
          fileId: item.response?.data?.[0]?.id || item.id,
        };
      }),
      remark,
    });
    setUpdateVisible(false);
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
    listType: 'text',
    maxCount: 10,
    accept,
    multiple: true,
    action: '/fileStorage/batchUploadFileId',
  };
  const onValuesChange = (changedValues: any, allValues: any) => {
    setImportLoading(true);
    const { fileList } = allValues;
    // 是否有正在上传的数据
    const isUploadData = Array.isArray(fileList)
      ? fileList.filter((it) => it.status === 'uploading').length > 0
      : 0;
    if (!isUploadData) {
      setImportLoading(false);
    }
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
        onValuesChange={onValuesChange}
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
        {submitType === 'route' ? (
          ''
        ) : (
          <Form.Item label="备注" name="remark">
            <TextArea maxLength={1000} />
          </Form.Item>
        )}

        <div className={styles.flexBox}>
          <Button onClick={handleCancel} style={{ marginRight: 5 }}>
            取消
          </Button>
          <Button disabled={importLoading} type="primary" htmlType="submit">
            保存
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
