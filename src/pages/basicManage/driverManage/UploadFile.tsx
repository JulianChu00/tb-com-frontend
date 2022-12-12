/*
 * @fileTile: 上传组件弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 08:59:39
 * @LastEditTime: 2022-11-28 15:47:00
 */
import React, { useState } from 'react';
import { Modal, Button, Upload, Divider, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd/es/upload/interface';
import { batchImport } from '@/services/Basic';
import {
  carrierBatchPigImport,
  carrierBatchFeedImport,
  customerBatchPigImport,
  customerBatchFeedImport,
} from '@/services/Expense';
import { randomString } from '@/utils/utils';
import UploadError from './UploadError';
interface uploadModalProps {
  uploadModalVisible: boolean;
  onConfirmUpload: () => void;
  setUploadModalVisible: (val: boolean) => void;
  onDownloadModelFile?: () => void; //导出数据
  accept?: string;
  fromType?: string; //来源文件
}
const UploadFileModal: React.FC<uploadModalProps> = (props) => {
  const {
    onConfirmUpload,
    uploadModalVisible,
    setUploadModalVisible,
    onDownloadModelFile,
    accept,
    fromType,
  } = props;
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false); //是否正在上传
  const defaultExtention = '.doc,.docx,.zip,.rar,.pdf,.jpeg,.png';
  const [isError, setIsError] = useState(false); //是否上传失败

  const handleCancel = () => {
    setUploadModalVisible(false);
    setFileList([]);
    setIsError(false);
  };

  let uploadTimer: any;
  let modalInfo: any;
  // 导入司机
  const handleUploadFile = (form: any) => {
    batchImport(form)
      .then((res: any) => {
        if (res.code === 200) {
          setFileList([]);
          message.success('操作成功，司机批量导入成功');
          onConfirmUpload();
        } else if (res.code === 500) {
          Modal.error({
            content: res.msg.split('\n').map((val: any, idx: number) => {
              return (
                <>
                  <p key={randomString(8)}>{val}</p>
                  <br key={randomString(8)} style={{ display: idx > 0 ? 'block' : 'none' }} />
                </>
              );
            }),
            centered: true,
            okText: '确认',
          });
          setFileList([]);
          setUploadModalVisible(false);
        }
      })
      .catch((err) => {
        console.log(err);
        setFileList([]);
      })
      .finally(() => {
        setIsUploading(false);
        uploadTimer && clearTimeout(uploadTimer);
        modalInfo && modalInfo.destroy();
      });
  };
  // 导入承运商(生猪)结算表单
  const handleUploadPigCarrierFile = (form: any) => {
    carrierBatchPigImport(form)
      .then((res: any) => {
        if (res.code === 200) {
          setFileList([]);
          message.success('操作成功，承运商-生猪结算单批量导入成功');
          onConfirmUpload();
        } else if (res.code === 500) {
          setIsError(true);
          // setFileList([]);
          // setUploadModalVisible(false);
        }
      })
      .catch((err) => {
        console.log(err);
        setFileList([]);
      })
      .finally(() => {
        setIsUploading(false);
        uploadTimer && clearTimeout(uploadTimer);
        modalInfo && modalInfo.destroy();
      });
  };
  // 导入承运商(饲料)结算表单
  const handleUploadFeedCarrierFile = (form: any) => {
    carrierBatchFeedImport(form)
      .then((res: any) => {
        if (res.code === 200) {
          setFileList([]);
          message.success('操作成功，承运商-饲料结算单批量导入成功');
          onConfirmUpload();
        } else if (res.code === 500) {
          setIsError(true);
          // setFileList([]);
          // setUploadModalVisible(false);
        }
      })
      .catch((err) => {
        console.log(err);
        setFileList([]);
      })
      .finally(() => {
        setIsUploading(false);
        uploadTimer && clearTimeout(uploadTimer);
        modalInfo && modalInfo.destroy();
      });
  };
  // 导入客户(生猪)结算表单
  const handleUploadPigCustomerFile = (form: any) => {
    customerBatchPigImport(form)
      .then((res: any) => {
        if (res.code === 200) {
          setFileList([]);
          message.success('操作成功，客户-生猪结算单批量导入成功');
          onConfirmUpload();
        } else if (res.code === 500) {
          setIsError(true);
        }
      })
      .catch((err) => {
        console.log(err);
        setFileList([]);
      })
      .finally(() => {
        setIsUploading(false);
        uploadTimer && clearTimeout(uploadTimer);
        modalInfo && modalInfo.destroy();
      });
  };
  // 导入客户(饲料)结算表单
  const handleUploadFeedCustomerFile = (form: any) => {
    customerBatchFeedImport(form)
      .then((res: any) => {
        if (res.code === 200) {
          setFileList([]);
          message.success('操作成功，客户-生猪结算单批量导入成功');
          onConfirmUpload();
        } else if (res.code === 500) {
          setIsError(true);
        }
      })
      .catch((err) => {
        console.log(err);
        setFileList([]);
      })
      .finally(() => {
        setIsUploading(false);
        uploadTimer && clearTimeout(uploadTimer);
        modalInfo && modalInfo.destroy();
      });
  };
  const upload = () => {
    const form = new FormData();
    fileList.forEach((file) => {
      form.append('file', file);
    });
    setIsUploading(true);
    uploadTimer = setTimeout(() => {
      clearTimeout(uploadTimer);
      modalInfo = Modal.info({
        title: '导入提示',
        content: (
          <div>
            <p>
              当前结算单系统已执行超过2分钟，因为数据量过大，系统会在后台继续执行，您可关闭弹出框，做其他工作，5~10分钟后查询数据确认是否全部完成，谢谢！
            </p>
          </div>
        ),
        onOk() {
          setUploadModalVisible(false);
        },
      });
    }, 120 * 1000);
    if (fromType === 'pigCarrier') {
      handleUploadPigCarrierFile(form);
      return;
    }
    if (fromType === 'feedCarrier') {
      handleUploadFeedCarrierFile(form);
      return;
    }
    if (fromType === 'pigCustomer') {
      handleUploadPigCustomerFile(form);
      return;
    }
    if (fromType === 'feedCustomer') {
      handleUploadFeedCustomerFile(form);
      return;
    }
    handleUploadFile(form);
  };
  const options: UploadProps = {
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
    },
    beforeUpload: (file) => {
      setFileList([file]);

      return false;
    },
    fileList,
    accept: accept || defaultExtention,
  };
  return (
    <Modal
      title="导入文件"
      width={600}
      closable={!isUploading}
      keyboard={!isUploading}
      maskClosable={!isUploading}
      centered={true}
      footer={null}
      destroyOnClose={true}
      visible={uploadModalVisible}
      onCancel={handleCancel}
    >
      {isError ? (
        <UploadError
          value={''}
          onDownloadModelFile={onDownloadModelFile}
          importFile={fileList[0]}
          setIsError={setIsError}
          handleCancel={handleCancel}
        />
      ) : (
        <>
          <Upload {...options}>
            <Button
              icon={<UploadOutlined />}
              size="large"
              style={{ marginBottom: 10, width: 200, borderRadius: 4 }}
            >
              上传文件
            </Button>
            <p className="ant-upload-hint">支持扩展名：{accept || defaultExtention} 表格文件</p>
          </Upload>
          <Divider />
          <p className="ant-upload-hint" style={{ fontSize: 10, color: 'rgb(240, 7, 7)' }}>
            *当前页面操作时，上传成功后，若重新上传则覆盖原文件
          </p>
          <Button
            type="primary"
            onClick={upload}
            loading={isUploading}
            disabled={fileList.length === 0}
            style={{ margin: '60px auto 0px', textAlign: 'center', display: 'block' }}
          >
            确定
          </Button>
          {fromType && isUploading ? (
            <p
              className="ant-upload-hint"
              style={{ fontSize: 10, color: '#aaa', marginTop: '20px', textAlign: 'center' }}
            >
              导入操作较为耗时，请耐心等待，或者稍后再查看结果
            </p>
          ) : (
            ''
          )}
        </>
      )}
    </Modal>
  );
};
export default UploadFileModal;
