/*
 * @fileTile:
 * @Description: 文件上传
 * @Autor: zsf
 * @Date: 2022-07-12 10:22:35
 * @LastEditTime: 2022-07-21 19:14:59
 */
import { InboxOutlined, LoadingOutlined } from '@ant-design/icons';
import { message, Upload, Space } from 'antd';
import React, { useState } from 'react';
import { uploadPictures, uploadLogisticsFile } from '@/services/Basic';
const { Dragger } = Upload;

interface uploadProps {
  accept?: string;
  isOrder?: boolean;
  value: any;
  onChange: (val: any) => void;
  setIsError: (val: boolean) => void;
  setImportFile: (val: any) => void;
}
const UploadFile: React.FC<uploadProps> = (props) => {
  const { accept, onChange, value, isOrder, setImportFile, setIsError } = props;
  const [uploading, setUploading] = useState(false); //上传Loading
  const defaultExtention = '.doc,.docx,.zip,.rar,.pdf,.jpeg,.png';
  //   物流订单上传
  const uploadOrderExcel = (file: any) => {
    setUploading(true);
    let form = new FormData();
    form.append('file', file.file);
    form.append('fileType', 1);
    setImportFile(file.file);
    uploadLogisticsFile(form).then((res: any) => {
      if (res.code === 200) {
        onChange(res.data);
        setUploading(false);
        setIsError(false);
      } else {
        onChange(null);
        setUploading(false);
        if (!isOrder) {
          message.error(res.msg);
        }
        setIsError(true);
      }
    });
  };
  const uploadFile = (file: any) => {
    setUploading(true);
    let form = new FormData();
    form.append('file', file.file);
    uploadPictures(form).then((res: any) => {
      if (res.code === 200) {
        onChange(res.data);
        setUploading(false);
      } else {
        onChange(null);
        setUploading(false);

        if (!isOrder) {
          message.error(res.msg);
        }
      }
    });
  };
  const draggerProps = {
    name: 'file',
    multiple: true,
    accept: accept || defaultExtention,
    showUploadList: false,
    customRequest(file: any) {
      if (isOrder) {
        uploadOrderExcel(file);
      } else {
        uploadFile(file);
      }
    },

    onDrop(e) {
      // console.log('Dropped files', e.dataTransfer.files);
    },
    // fileList:{file ? [file] : []}
  };
  return (
    <Dragger {...draggerProps}>
      <p className="ant-upload-drag-icon">{uploading ? <LoadingOutlined /> : <InboxOutlined />}</p>
      {value ? <p style={{ fontSize: 18 }}>文件导入完成</p> : ''}
      {value ? (
        <Space>
          <span>{value?.fileName}文件上传成功</span>
          {value?.total ? <span>共处理{value?.total || 0}条数据</span> : ''}
        </Space>
      ) : (
        <div>
          <p className="ant-upload-text">点击或拖拽上传文件</p>
          <p className="ant-upload-hint">支持扩展名：{accept || defaultExtention}</p>
        </div>
      )}
    </Dragger>
  );
};

export default UploadFile;
