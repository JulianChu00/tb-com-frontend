import { uploadPictures } from '@/services/Basic';
import { PlusOutlined } from '@ant-design/icons';
import { ProFormUploadButton } from '@ant-design/pro-components';
import { message, Modal, Upload } from 'antd';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import React, { useState } from 'react';
import '@/pages/commonStyle.less';
interface uploadProps {
  fileList: any[];
  onChange: (val: boolean) => void;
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
  const { onChange, setFileList, fileList } = props;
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
        console.log(file);
        fileListCopy[0].status = 'done';
        setFileList(fileListCopy);
      } else {
        fileListCopy[0].status = 'error';
        message.error(res.msg);
        onChange(null);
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
    }
    console.log(newFileList);
    setFileList(newFileList);
  };
  const beforeUpload = (file: RcFile) => {
    console.log(file);
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      message.error(' JPG/PNG file!');
    }
    const isLt2M = file.size / 1024 < 500;
    if (!isLt2M) {
      message.error('Image must smaller than 500KB!');
    }
    return isJpgOrPng && isLt2M;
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
          listType: 'picture-card',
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
