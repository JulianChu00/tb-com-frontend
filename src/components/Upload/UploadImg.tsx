import { uploadPictures } from '@/services/Basic';
import { PlusOutlined } from '@ant-design/icons';
import { ProFormUploadButton } from '@ant-design/pro-components';
import { message, Modal, Upload } from 'antd';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import React, { useState } from 'react';
import '@/pages/commonStyle.less';
interface uploadProps {
  fileList: any[];
  disabled: boolean;
  accept?: string;
  onChange: (val: any) => void;
  setFileList: (val: any) => void;
}
const getBase64 = (file: any) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => resolve(reader.result);

    reader.onerror = (error) => reject(error);
  });

const App: React.FC<uploadProps> = (props) => {
  const defaultExtention = '.jpeg,.png,.jpg,.gif,.webp';
  const { onChange, setFileList, fileList, disabled, accept } = props;
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');

  const handleCancel = () => setPreviewOpen(false);
  const uploadFile = (file: any) => {
    const form = new FormData();
    form.append('file', file.file);
    uploadPictures(form).then((res: any) => {
      const fileListCopy = fileList;
      if (res.code === 200) {
        onChange(res.data);
        fileListCopy[0].status = 'done';
        setFileList(fileListCopy);
      } else {
        fileListCopy[0].status = 'error';
        message.error(res.msg);
        onChange({});
        setFileList([]);
      }
    });
  };
  const handlePreview = async (file) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj);
    }

    setPreviewImage(file.url || file.preview);
    setPreviewOpen(true);
    setPreviewTitle(file.name || file.url.substring(file.url.lastIndexOf('/') + 1));
  };

  const handleChange = ({ fileList: newFileList }) => {
    if (newFileList.length) {
      newFileList[0].status = 'done';
      const isLt2M = newFileList[0].size / 1024 < 500;
      if (!isLt2M) {
        setFileList([]);
      } else {
        setFileList(newFileList);
      }
    } else {
      setFileList(newFileList);
    }
  };
  const beforeUpload = (file: RcFile) => {
    const isLt2M = file.size / 1024 < 500;
    if (!isLt2M) {
      message.error('图片大小不超过500KB!');
    }
    return isLt2M;
  };
  return (
    <>
      <ProFormUploadButton
        name="pictureInfo"
        label="照片"
        width="md"
        max={1}
        fieldProps={{
          name: 'file',
          disabled: disabled,
          listType: 'picture-card',
          accept: accept || defaultExtention,
          showUploadList: true,
          customRequest(file: any) {
            uploadFile(file);
          },
          onPreview(file) {
            handlePreview(file);
          },
          onChange(info) {
            handleChange(info);
          },
          beforeUpload,
        }}
        fileList={fileList}
        extra="请上传图片格式文件，文件大小不超过500KB"
      />
      <Modal visible={previewOpen} title={previewTitle} footer={null} onCancel={handleCancel}>
        <img
          alt="example"
          style={{
            width: '100%',
          }}
          src={previewImage}
        />
      </Modal>
    </>
  );
};

export default App;
