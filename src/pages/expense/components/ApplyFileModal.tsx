/*
 * @Author: zsf
 * @Date: 2024-09-05 14:26:11
 * @fileName:审核依据弹窗
 * @LastEditTime: 2024-09-06 09:13:01
 * @Description:
 */
import React, { useEffect, useState } from 'react';
import { Modal, Image, Button } from 'antd';
import { getUploadFileListByIds } from '@/services/Logistics';
import { downloadUrl } from '@/utils/utils';

export default function ApplyFileModal(props: any) {
  const { previewFileVisible, setPreviewFileVisible, applyData } = props;

  const [imgList, setImgList] = useState([]);
  const [fileList, setFileList] = useState([]);
  const envHost = sessionStorage.getItem('host');

  const handleCancel = () => {
    setPreviewFileVisible(false);
  };
  const queryData = () => {
    const { fileIds } = applyData;
    getUploadFileListByIds({ fileId: fileIds }).then((res: any) => {
      if (res.code === 200) {
        //找出文件名后缀是jpg png的文件
        let imgList = res.data.filter((item: any) => {
          return item.fileName.endsWith('.jpg') || item.fileName.endsWith('.png');
        });
        //找出文件名后缀是jpg png的文件
        let fileList = res.data.filter((item: any) => {
          return (
            item.fileName.endsWith('.docx') ||
            item.fileName.endsWith('.pdf') ||
            item.fileName.endsWith('.xlsx')
          );
        });
        setImgList(imgList);
        setFileList(fileList);
      }
    });
  };
  const handleDownload = (item: any) => {
    downloadUrl(`${envHost}logistics/fileUploadBase/preview?id=${item.attachId}`, item.fileName);
  };
  useEffect(() => {
    queryData();
  }, []);
  return (
    <Modal
      title={<span style={{ fontWeight: 'bold', color: '#007AFF' }}>审核依据</span>}
      open={previewFileVisible}
      onCancel={handleCancel}
      footer={null}
    >
      <Image.PreviewGroup>
        {imgList.map((item) => {
          return (
            <Image
              width={100}
              src={`${envHost}logistics/fileUploadBase/preview?id=${item.attachId}`}
            />
          );
        })}
      </Image.PreviewGroup>
      <div>
        {fileList.map((item, index) => {
          return (
            <span
              style={{ color: '#007AFF' }}
              onClick={() => {
                handleDownload(item);
              }}
            >
              {item.fileName}
              {index !== fileList.length - 1 ? '、' : ''}
            </span>
          );
        })}
      </div>
      {applyData.reason ? <div style={{ marginTop: 20 }}>申请理由：{applyData.reason}</div> : ''}
    </Modal>
  );
}
