/*
 * @fileTile: 上传组件弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 08:59:39
 * @LastEditTime: 2022-08-22 13:41:50
 */
import React, { useState } from 'react';
import { Modal, Button } from 'antd';
import UploadFile from './UploadFile';
import OrderUploadFile from './OrderUploadFile';
import UploadError from './UploadError';
interface uploadModalProps {
  uploadModalVisible: boolean;
  value: any;
  onChange: (val: any) => void;
  onConfirmUpload: () => void;
  setUploadModalVisible: (val: boolean) => void;
  downloadModelFile?: () => void;
  accept?: string;
  showFooter?: boolean;
  isOrder?: boolean; //是否是订单页导入
  isColdOrder?: boolean; //是否是冷链订单页导入
}
const UploadFileModal: React.FC<uploadModalProps> = (props) => {
  const {
    value,
    onChange,
    onConfirmUpload,
    uploadModalVisible,
    setUploadModalVisible,
    accept,
    showFooter,
    isOrder,
    isColdOrder,
    downloadModelFile,
  } = props;

  const [importFile, setImportFile] = useState(null); //导入的文件
  const [isError, setIsError] = useState(false); //是否上传失败
  const [isUploading, setIsUploading] = useState(false); //是否正在上传
  const [uploadSuccess, setUploadSuccess] = useState(false); //是否上传成功

  const handleCancel = () => {
    setUploadModalVisible(false);
    onChange(null);
  };
  return (
    <Modal
      title={isUploading || uploadSuccess ? '' : '导入文件'}
      width={600}
      closable={!isUploading}
      keyboard={!isUploading}
      maskClosable={!isUploading}
      centered={true}
      footer={
        showFooter
          ? isError
            ? ''
            : [
                <Button key="back" onClick={handleCancel}>
                  取消
                </Button>,
                <Button key="submit" type="primary" onClick={onConfirmUpload}>
                  确认
                </Button>,
              ]
          : null
      }
      destroyOnClose={true}
      visible={uploadModalVisible}
      onCancel={handleCancel}
    >
      {isError ? (
        <UploadError
          isColdOrder={isColdOrder}
          value={value}
          downloadModelFile={downloadModelFile}
          importFile={importFile}
          setIsError={setIsError}
          handleCancel={handleCancel}
        />
      ) : isOrder ? (
        <OrderUploadFile
          accept={accept}
          value={value}
          isUploading={isUploading}
          uploadSuccess={uploadSuccess}
          setImportFile={setImportFile}
          setIsError={setIsError}
          setIsUploading={setIsUploading}
          onConfirmUpload={onConfirmUpload}
          setUploadSuccess={setUploadSuccess}
          setUploadModalVisible={setUploadModalVisible}
          onChange={onChange}
          isOrder={isOrder}
          isColdOrder={isColdOrder}
          handleCancel={handleCancel}
        />
      ) : (
        <UploadFile
          accept={accept}
          value={value}
          setImportFile={setImportFile}
          setIsError={setIsError}
          onChange={onChange}
          isOrder={isOrder}
        />
      )}
    </Modal>
  );
};
export default UploadFileModal;
