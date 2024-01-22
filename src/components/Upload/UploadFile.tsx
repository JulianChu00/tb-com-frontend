/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-29 08:46:19
 * @LastEditTime: 2023-12-20 14:09:39
 */
/*
 * @fileTile:
 * @Description: 文件上传
 * @Autor: zsf
 * @Date: 2022-07-12 10:22:35
 * @LastEditTime: 2022-09-14 11:04:12
 */
import { InboxOutlined, LoadingOutlined, UploadOutlined } from '@ant-design/icons';
import { message, Upload, Space, Button } from 'antd';
import React, { useState } from 'react';
import { uploadPictures, uploadLogisticsFile } from '@/services/Basic';
import type { RcFile } from 'antd/es/upload/interface';
import '@/pages/commonStyle.less';

const { Dragger } = Upload;

interface uploadProps {
  accept?: string;
  isOrder?: boolean;
  value: any;
  imgPath?: string;
  onChange: (val: any) => void;
  setIsError: (val: boolean) => void;
  setImportFile: (val: any) => void;
  beforeUpload: (file: RcFile)=> boolean;
}
const UploadFile: React.FC<uploadProps> = (props) => {
  const { imgPath, accept, onChange, value, isOrder, setImportFile, setIsError, beforeUpload=null } = props;
  const [uploading, setUploading] = useState(false); //上传Loading
  const defaultExtention = '.doc,.docx,.zip,.rar,.pdf,.jpeg,.png';
  let listType = 'text';

  let fileList: any = [];

  if (value && typeof value === 'object') {
    fileList = [
      {
        uid: value.id,
        url: value.filePath,
        thumbUrl: value.filePath,
        status: 'done',
        name: value.fileName,
      },
    ];
    const { fileName } = value;
    const [name,filetype] = fileName.split('.')    
    if(['jpg','jpeg','png','gif','bmp','webp','svg'].includes(filetype)){
      listType = 'picture-card';
    }
  }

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
    accept: accept || defaultExtention,
    showUploadList: false,
    customRequest(file: any) {
      if (isOrder) {
        uploadOrderExcel(file);
      } else {
        uploadFile(file);
      }
    },
    onDrop(e) {},
    beforeUpload
  };
  const uploadProps = {
    name: 'file',
    listType: listType,
    accept: accept || defaultExtention,
    // fileList: fileList,
    showUploadList: false,
    customRequest(file: any) {
      if (isOrder) {
        uploadOrderExcel(file);
      } else {
        uploadFile(file);
      }
    },
    onRemove: (file: any) => {
      onChange(null);
    },
    onDrop(e) {},
  };
  return (
    <>
      {listType === 'text' ? (
        <Dragger {...draggerProps}>
          <p className="ant-upload-drag-icon">
            {uploading ? <LoadingOutlined /> : <InboxOutlined />}
          </p>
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
      ) : (
        <Upload {...uploadProps}>
          {value ? (
            <img
              // src={`${imgPath}logistics/fileUploadBase/preview?id=${value.id}`}
              src={`${imgPath}logistics/fileUploadBase/frontPreview?fileName=${
                value.fileName
              }&filePath=${encodeURIComponent(value.filePath)}`}
              alt="avatar"
              style={{ maxWidth: '100%', width: 'auto', height: '100%' }}
            />
          ) : (
            <Button icon={<UploadOutlined />}>Upload</Button>
          )}
        </Upload>
      )}
    </>
  );
};

export default UploadFile;
