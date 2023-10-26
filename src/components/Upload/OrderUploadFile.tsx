import { ExclamationCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, message, Upload, Divider, Spin, Space, Modal } from 'antd';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import React, { useState } from 'react';
import { uploadColdChainFile, uploadLogisticsFile } from '@/services/Basic';
import { checkAttachmentName, updateUnlockStatusToDo } from '@/services/Logistics';
import _ from 'lodash';
const { confirm } = Modal;
interface orderUploadFileProps {
  accept?: string;
  isOrder?: boolean;
  isColdOrder?: boolean;
  value: any;
  isUploading: boolean;
  uploadSuccess: boolean;
  onChange: (val: any) => void;
  setIsError: (val: boolean) => void;
  setIsUploading: (val: boolean) => void;
  setUploadSuccess: (val: boolean) => void;
  setUploadModalVisible: (val: boolean) => void;
  setImportFile: (val: any) => void;
  onConfirmUpload: (val: any) => void;
  handleCancel: () => void;
}
const OrderUploadFile: React.FC<orderUploadFileProps> = ({
  accept,
  onChange,
  isUploading,
  uploadSuccess,
  value,
  isOrder,
  isColdOrder,
  setImportFile,
  setIsError,
  setIsUploading,
  setUploadSuccess,
  setUploadModalVisible,
  onConfirmUpload,
  handleCancel,
}) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [checkResult, setCheckResult] = useState({});
  const [isChecking, setIsChecking] = useState(false); //是否正在校验文件名
  const [checkDialog, setCheckDialog] = useState(false); //校验后弹窗
  const defaultExtention = '.doc,.docx,.zip,.rar,.pdf,.jpeg,.png';

  const upload = () => {
    const form = new FormData();
    fileList.forEach((file) => {
      form.append('file', file);
      if (!isColdOrder) {
        form.append('fileType', 1);
      }
      setImportFile(file);
    });
    setIsUploading(true);
    if (isColdOrder) {
      handleUploadColdChainFile(form);
    } else {
      handleUploadLogisticsFile(form);
    }
  };
  // 导入订单
  const handleUploadLogisticsFile = (form: any) => {
    uploadLogisticsFile(form)
      .then((res: any) => {
        if (res.code === 200) {
          const isLock = _.get(res, 'data.isLock', '');
          const orderApllyList = _.get(res, 'data.orderApllyList', []);
          const lockTotal = _.get(res, 'data.lockTotal', 0);
          // 校验是否加过锁
          if (isLock == 1) {
            handleCancel();
            // 加锁了 弹窗提示 后点击确认调用解锁接口
            confirm({
              title: '操作提示',
              icon: <ExclamationCircleOutlined />,
              content: (
                <>
                  <div>
                    当前业务操作存在
                    <span style={{ color: 'red' }}>部分数据已加锁，【总数：{lockTotal}】</span>
                    是否申请解锁？确认会自动申请解锁申请，请知悉。
                  </div>
                  <div style={{ color: 'red' }}>*跨月补录单据系统会加锁（创建时间进行判断）。</div>
                  <div style={{ color: 'red' }}>
                    *申请后，需要上级审批通过系统才会自动将解锁数据录入。
                  </div>
                </>
              ),
              onOk() {
                validateIsLock(orderApllyList);
              },
              onCancel() {
                console.log('Cancel');
              },
            });
            return;
          }

          onChange(res.data);
          setIsUploading(false);
          setFileList([]);
          setIsError(false);
          setUploadSuccess(true);
        } else {
          onChange(res);
          setIsUploading(false);
          setUploadSuccess(false);
          setFileList([]);
          setIsError(true);
        }
      })
      .catch(() => {
        onChange(null);
        setIsUploading(false);
        setUploadSuccess(false);
        setFileList([]);
        setIsError(true);
      });
  };
  const validateIsLock = (data: any) => {
    updateUnlockStatusToDo({ orderNums: data.join(',') }).then((res: any) => {
      if (res.code === 200) {
        message.success('提交解锁申请成功');
        setUploadModalVisible(false);
        return;
      }
      message.error(res.msg || '提交解锁申请失败');
    });
  };
  // 导入冷链订单
  const handleUploadColdChainFile = (form: any) => {
    uploadColdChainFile(form)
      .then((res: any) => {
        if (res.code === 200) {
          onChange(res.data);
          setIsUploading(false);
          setFileList([]);
          setIsError(false);
          setUploadSuccess(true);
        } else {
          onChange(res);
          setIsUploading(false);
          setUploadSuccess(false);
          setFileList([]);
          setIsError(true);
        }
      })
      .catch(() => {
        onChange(null);
        setIsUploading(false);
        setUploadSuccess(false);
        setFileList([]);
        setIsError(true);
      });
  };
  const handleUpload = async () => {
    if (checkResult.code == 500 && Object.keys(checkResult.data)[0] == '1') {
      setUploadModalVisible(false);
      setCheckDialog(false);
    } else if (
      checkResult.code == 200 ||
      (checkResult.code == 500 && Object.keys(checkResult.data)[0] == '2')
    ) {
      setCheckDialog(false);
      upload();
    }
  };
  const checkAttachment = async () => {
    try {
      setIsChecking(true);
      const result = await checkAttachmentName({ fileName: fileList[0].name.split('.')[0] });
      setIsChecking(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      setCheckResult(result.data);
      if (result.data.code != 200) {
        setCheckDialog(true);
      } else {
        setCheckDialog(false);
        upload();
      }
    } catch (error) {
      setIsChecking(false);
      message.error(error);
    }
  };
  const props: UploadProps = {
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
      onChange(...newFileList);
    },
    beforeUpload: (file) => {
      // if (fileList.some((val) => val.name == file.name)) {
      //   message.error('请勿上传重复文件');
      // } else {
      setFileList([file]);
      onChange(...fileList);
      // }

      return false;
    },
    fileList,
    accept: accept || defaultExtention,
  };

  return checkDialog ? (
    <>
      <p className="ant-upload-hint" style={{ fontSize: 18, textAlign: 'center' }}>
        {Object.values(checkResult.data)[0]}
      </p>
      <Divider />
      <Button
        type="primary"
        onClick={handleUpload}
        style={{ margin: '60px auto 0px', textAlign: 'center', display: 'block' }}
      >
        确定
      </Button>
    </>
  ) : isUploading ? (
    <>
      <p
        className="ant-upload-hint"
        style={{ fontWeight: 400, fontSize: 14, color: 'rgb(16, 16, 16)' }}
      >
        正在导入文件：【{fileList.map((val) => val.name).join('/')}】,请稍等
      </p>
      <p
        className="ant-upload-hint"
        style={{ fontWeight: 400, fontSize: 14, color: 'rgb(16, 16, 16)' }}
      >
        系统会对文件中数据检查，包括订单编号是否重复、数据完整性、数据格式
      </p>
      <Spin size="large" style={{ textAlign: 'center', display: 'block', marginTop: 50 }} />
    </>
  ) : uploadSuccess ? (
    <>
      {value ? <p style={{ fontSize: 18, textAlign: 'center' }}>文件导入完成</p> : ''}
      <div style={{ textAlign: 'center' }}>
        <span>【{value?.fileName}】文件上传成功，</span>
        {value?.total ? <span>共处理{value?.total || 0}条数据</span> : ''}
      </div>
      <Divider />
      <Button
        type="text"
        size="large"
        danger
        onClick={onConfirmUpload}
        style={{ margin: '24px auto 0px', textAlign: 'center', display: 'block' }}
      >
        确认
      </Button>
    </>
  ) : (
    <>
      <Upload {...props}>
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
        onClick={checkAttachment}
        loading={isChecking}
        disabled={fileList.length === 0}
        style={{ margin: '60px auto 0px', textAlign: 'center', display: 'block' }}
      >
        确定
      </Button>
    </>
  );
};

export default OrderUploadFile;
