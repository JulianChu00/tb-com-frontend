/*
 * @fileTile: 上传组件弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 08:59:39
 * @LastEditTime: 2022-07-20 18:11:08
 */
import React, { useState } from 'react';
import { Modal, Button } from 'antd';
import UploadFile from './UploadFile';
import UploadError from './UploadError';
interface uploadModalProps {
  uploadModalVisible: boolean;
  value: string;
  onChange: (val: any) => void;
  onConfirmUpload: () => void;
  setUploadModalVisible: (val: boolean) => void;
  accept?: string;
  showFooter?: boolean;
  isOrder?: boolean; //是否是订单页导入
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
  } = props;
  const [importFile, setImportFile] = useState(null); //导入的文件
  const [isError, setIsError] = useState(false); //是否上传失败

  const handleCancel = () => {
    setUploadModalVisible(false);
    onChange(null);
  };
  return (
    <Modal
      title="导入文件"
      width={600}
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
        <UploadError importFile={importFile} setIsError={setIsError} handleCancel={handleCancel} />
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
