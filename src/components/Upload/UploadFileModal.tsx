/*
 * @fileTile: 上传组件弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 08:59:39
 * @LastEditTime: 2022-07-18 14:14:41
 */
import React from 'react';
import { Modal, Button } from 'antd';
import UploadFile from './UploadFile';
interface uploadModalProps {
  uploadModalVisible: boolean;
  value: string;
  onChange: (val: any) => void;
  onConfirmUpload: () => void;
  setUploadModalVisible: (val: boolean) => void;
  accept?: string;
  showFooter?: boolean;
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
  } = props;
  const handleCancel = () => {
    setUploadModalVisible(false);
    onChange({});
  };
  return (
    <Modal
      title="导入文件"
      footer={
        showFooter
          ? [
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
      <UploadFile accept={accept} value={value} onChange={onChange} />
    </Modal>
  );
};
export default UploadFileModal;
