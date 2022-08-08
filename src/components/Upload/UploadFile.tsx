/*
 * @fileTile:
 * @Description: 文件上传
 * @Autor: zsf
 * @Date: 2022-07-12 10:22:35
 * @LastEditTime: 2022-08-08 14:01:39
 */
import { InboxOutlined, LoadingOutlined, UploadOutlined } from '@ant-design/icons';
import { message, Upload, Space,Button } from 'antd';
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
  let listType='text'

  const imgArr=['.pdf','.jpeg','.png']

  let fileList=[]

  if(value){
    fileList=[{
      uid:value.id,
      url:value.filePath,
      thumbUrl:value.filePath,
      status:'done',
      name:value.fileName
    }]
    const {fileName}=value;

    if(fileName.indexOf('.jpeg')>-1 || fileName.indexOf('.png')>-1){
      listType='picture'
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
  console.log(value,'value')

  const draggerProps = {
    name: 'file',
    listType:listType,
    accept: accept || defaultExtention,
    fileList:fileList,
    customRequest(file: any) {
      if (isOrder) {
        uploadOrderExcel(file);
      } else {
        uploadFile(file);
      }
    },
    onRemove  :(file:any)=>{
      onChange(null);
    },

    onDrop(e) {
      // console.log('Dropped files', e.dataTransfer.files);
    },
    // fileList:{file ? [file] : []}
  };

  return (
    <Upload
      {...draggerProps}
    >
      {value?'':<Button icon={<UploadOutlined />}>Upload</Button>}
    </Upload>

    // <Dragger {...draggerProps}>
    //   <p className="ant-upload-drag-icon">{uploading ? <LoadingOutlined /> : <InboxOutlined />}</p>
    //   {value ? <p style={{ fontSize: 18 }}>文件导入完成</p> : ''}
    //   {value ? (
    //     <Space>
    //       <span>{value?.fileName}文件上传成功</span>
    //       {value?.total ? <span>共处理{value?.total || 0}条数据</span> : ''}
    //     </Space>
    //   ) : (
    //     <div>
    //       <p className="ant-upload-text">点击或拖拽上传文件</p>
    //       <p className="ant-upload-hint">支持扩展名：{accept || defaultExtention}</p>
    //     </div>
    //   )}
    // </Dragger>
  );
};

export default UploadFile;
