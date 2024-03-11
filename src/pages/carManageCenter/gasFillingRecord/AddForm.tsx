import React, { useState, useEffect } from 'react';
import { Modal, Form, Row, Col, Input, Select, Button, message, Upload, InputNumber } from 'antd';
import styles from '@/pages/commonStyle.less';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { getFuelRecordInfo, editFuelRecord } from '@/services/CarCenter';
import ImagePreview from '@/components/ImagePreview';
import { batchUploadFileId, getFilePath } from '@/services/Common';
import _ from 'lodash';
import { exportFile } from '@/utils/utils';
import sryles from '@/pages/commonStyle.less';

interface addFromProps {
  addFormVisible: boolean;
  pageType: string;
  selectRowKey: any;
  setAddFormVisible: (val: boolean) => void;
  refreshData: () => void;
}

const AddForm: React.FC<addFromProps> = (props) => {
  const envHost = sessionStorage.getItem('host');

  const [form] = Form.useForm();
  const { pageType, addFormVisible, setAddFormVisible, selectRowKey, refreshData } = props;
  const [loading, setLoading] = useState(false);
  const [beforeFileList, setBeforeFileList] = useState([]);
  const [afterFileList, setAfterFileList] = useState([]);
  const [displayFileList, setDisplayFileList] = useState([]);
  const [attaFlieList, setAttaFlieList] = useState([]);
  const [imgVisible, setImgVisible] = useState(false); //加油图片预览
  const [imgIds, setImgIds] = useState([]); // 展示加油量图片
  const [cardNo, setCardNo] = useState(''); // 卡号

  const getInfo = () => {
    getFuelRecordInfo({
      id: selectRowKey[0],
    }).then((res: any) => {
      if (res.code === 200) {
        const {
          fuelVolume,
          unitPrice,
          paymentMethodCode,
          amount,
          payableAmount,
          discountAmount,
          remark,
          beforeRefuelFileList, //加油前
          afterRefuelFileList, //加油后
          displayRefuelFileList, //加油机
          fileList, //其他
          cardNo,
        } = res.data;
        setCardNo(cardNo);
        const beforeList = beforeRefuelFileList
          ? beforeRefuelFileList.map((it) => {
              return {
                url: `${envHost}logistics/fileUploadBase/preview?id=${it.attachId}`,
                name: `${it.fileName}`,
                status: 'done',
                uid: it.attachId,
              };
            })
          : [];
        const afterList = afterRefuelFileList
          ? afterRefuelFileList.map((it) => {
              return {
                url: `${envHost}logistics/fileUploadBase/preview?id=${it.attachId}`,
                name: `${it.fileName}`,
                status: 'done',
                uid: it.attachId,
              };
            })
          : [];
        const displayList = displayRefuelFileList
          ? displayRefuelFileList.map((it) => {
              return {
                url: `${envHost}logistics/fileUploadBase/preview?id=${it.attachId}`,
                name: `${it.fileName}`,
                status: 'done',
                uid: it.attachId,
              };
            })
          : [];
        const attaList = fileList
          ? fileList.map((it) => {
              return {
                url: `${envHost}logistics/fileUploadBase/preview?id=${it.attachId}`,
                name: `${it.fileName}`,
                status: 'done',
                uid: it.attachId,
              };
            })
          : [];
        form.setFieldsValue({
          fuelVolume,
          unitPrice,
          paymentMethodCode,
          amount,
          remark,
          payableAmount,
          discountAmount,
          // beforeFileList:beforeList
        });
        setBeforeFileList(beforeList);
        setAfterFileList(afterList);
        setDisplayFileList(displayList);
        setAttaFlieList(attaList);
      }
    });
  };
  useEffect(() => {
    getInfo();
  }, []);
  const handleCancel = () => {
    setLoading(false);
    form.resetFields(); // 清空表单
    setAddFormVisible(false);
  };

  const onFinish = (values: any) => {
    const beforeRefuelAttachmentIds = beforeFileList.map((it: any) => it.uid).join(';');
    const afterRefuelAttachmentIds = afterFileList.map((it: any) => it.uid).join(';');
    const displayRefuelAttachmentIds = displayFileList.map((it: any) => it.uid).join(';');
    const attachmentIds = attaFlieList.map((it: any) => it.uid).join(';');
    const {
      amount,
      fuelVolume,
      paymentMethodCode,
      remark,
      unitPrice,
      payableAmount,
      discountAmount,
    } = values;

    const params = {
      payableAmount,
      discountAmount,
      amount,
      fuelVolume,
      paymentMethodCode,
      remark,
      unitPrice,
      id: selectRowKey[0],
      beforeRefuelAttachmentIds,
      afterRefuelAttachmentIds,
      displayRefuelAttachmentIds,
      attachmentIds,
      modifySource: 2, //(1:手机端 2：pc端)"
      cardNo,
    };
    setLoading(true);
    editFuelRecord(params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '保存失败');
        return;
      }
      message.success('保存成功');
      handleCancel();
      refreshData();
    });
  };
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    return e?.fileList;
  };
  // 附件上传参数
  const getOptions = (list: any, type: string) => {
    const funMap = {
      before: setBeforeFileList,
      after: setAfterFileList,
      display: setDisplayFileList,
      atta: setAttaFlieList,
    };
    const fileListMap = {
      before: beforeFileList,
      after: afterFileList,
      display: displayFileList,
      atta: attaFlieList,
    };
    const setDataFun = funMap[type];
    const options = {
      disabled: pageType === 'view',
      fileList: list,
      name: 'files',
      listType: 'picture-card',
      accept: '.jpeg,.png,.jpg,.gif,.bmp',
      showUploadList: {
        showDownloadIcon: true,
        showPreviewIcon: true,
        showRemoveIcon: true,
      },
      customRequest: (file: any) => {
        const form = new FormData();
        form.append('files', file.file);
        batchUploadFileId(form).then((res: any) => {
          if (res.code !== 200) {
            message.error(res.msg || '上传失败');
            return;
          }
          const newFlieList = res.data.map((it: any) => {
            return {
              url: `${envHost}logistics/fileUploadBase/preview?id=${it.id}`,
              name: it.fileName,
              status: 'done',
              uid: it.id,
            };
          });
          setDataFun([...fileListMap[type], ...newFlieList]);
        });
      },

      onDownload: (file: any) => {
        const { uid } = file;
        // 下载文件
        getFilePath(uid).then((res: any) => {
          if (res.code === 200) {
            let fileName = res.data.fileName;
            exportFile('/logistics/fileUploadBase/download', { id: uid }, fileName);
          } else {
            message.error(res.msg || '获取文件信息失败');
          }
        });
      },
      onPreview: (file: any) => {
        const imgList = fileListMap[type].map((it: any) => it.uid);
        setImgIds(imgList);
        setImgVisible(true);
      },
      onRemove: (file: any) => {
        const index = list.indexOf(file);
        const newFileList = list.slice();
        newFileList.splice(index, 1);
        setDataFun(newFileList);
      },
      beforeUpload: (file: any) => {
        const isLt2M = file.size / 1024 / 1024 < 50;
        if (!isLt2M) {
          message.error('图片大小不超过50MB!');
        }
        return isLt2M;
        // setDataFun([file]);
        // return false;
      },
    };
    return options;
  };
  const onValuesChange = (changedValues: any, allValues: any) => {
    const keyArr = ['discountAmount', 'payableAmount'];
    for (let key in changedValues) {
      if (keyArr.includes(key)) {
        const discountAmount = _.get(allValues, 'discountAmount', 0);
        const payableAmount = _.get(allValues, 'payableAmount', 0);
        const amount = Number((payableAmount - discountAmount).toFixed(2));
        form.setFieldsValue({
          amount: amount,
        });
      }
    }
  };
  const uploadButton = (
    <div>
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>上传</div>
    </div>
  );
  return (
    <>
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />

      <Modal
        width={800}
        forceRender //关联form
        title={pageType === 'view' ? '查看' : '修改'}
        footer={null}
        destroyOnClose={true}
        visible={addFormVisible}
        onCancel={handleCancel}
        bodyStyle={{ height: 700, overflow: 'auto' }}
      >
        <Form
          labelAlign="right"
          labelWrap
          form={form}
          onFinish={onFinish}
          onValuesChange={onValuesChange}
        >
          <Row>
            <Col span={12}>
              <Form.Item
                label="加油量"
                name="fuelVolume"
                rules={[{ required: true }]}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
              >
                <InputNumber
                  addonAfter="升"
                  maxLength={10}
                  controls={false}
                  precision={2}
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  disabled={pageType === 'view'}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="单价"
                name="unitPrice"
                rules={[{ message: '请输入单价', required: true }]}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
              >
                <InputNumber
                  addonAfter="元/升"
                  maxLength={10}
                  controls={false}
                  precision={2}
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  disabled={pageType === 'view'}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="应付金额"
                name="payableAmount"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
                rules={[{ required: true, pattern: /^\d+(\.\d{1,2})?$/, message: '支持2位小数' }]}
              >
                <InputNumber
                  stringMode
                  addonAfter="元"
                  maxLength={100}
                  controls={false}
                  precision={2}
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  disabled={pageType === 'view'}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="折扣金额"
                name="discountAmount"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
                rules={[{ required: true, pattern: /^\d+(\.\d{1,2})?$/, message: '支持2位小数' }]}
              >
                <InputNumber
                  stringMode
                  addonAfter="元"
                  maxLength={100}
                  controls={false}
                  precision={2}
                  style={{ width: '100%' }}
                  disabled={pageType === 'view'}
                  placeholder="请输入"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12}>
              <Form.Item
                label="付款方式"
                name="paymentMethodCode"
                rules={[{ required: true }]}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
              >
                <Select
                  options={[
                    { value: 1, label: '现金支付' },
                    { value: 2, label: '中石化卡支付' },
                    { value: 3, label: '中石油卡支付' },
                    { value: 4, label: '中石化积分支付' },
                  ]}
                  placeholder="请选择"
                  disabled={true}
                  allowClear={false}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="支付金额"
                name="amount"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
                rules={[{ required: true, pattern: /^\d+(\.\d{1,2})?$/, message: '支持2位小数' }]}
              >
                <InputNumber
                  stringMode
                  addonAfter="元"
                  maxLength={100}
                  controls={false}
                  precision={2}
                  style={{ width: '100%' }}
                  disabled
                  placeholder="请输入"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24} pull={0}>
              <Form.Item label="" name="remark" labelCol={{ span: 0 }} wrapperCol={{ span: 24 }}>
                <Input.TextArea
                  style={{ width: '100%' }}
                  maxLength={1000}
                  showCount
                  rows={4}
                  allowClear
                  disabled={pageType === 'view'}
                  placeholder="请输入备注，1000字以内"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={24} pull={0}>
              <div style={{ marginBottom: 14 }}>
                上传附件（支持常规图片格式文件，不限个数，单个文件50M以内）
              </div>
            </Col>
          </Row>
          <Row>
            <Col span={12} pull={0}>
              <Form.Item
                getValueFromEvent={normFile}
                name="displayFileList"
                label="加油机"
                valuePropName="displayFileList"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
              >
                <Upload {...getOptions(displayFileList, 'display')} className={styles.uploadBtn}>
                  {uploadButton}
                  {/* <Button icon={<UploadOutlined />}>上传附件（加油机）</Button> */}
                </Upload>
              </Form.Item>
            </Col>
            <Col span={12} pull={0}>
              <Form.Item
                getValueFromEvent={normFile}
                name="beforeFileList"
                label="加油前"
                valuePropName="beforeFileList"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
              >
                <Upload {...getOptions(beforeFileList, 'before')} className={styles.uploadBtn}>
                  {/* <Button icon={<UploadOutlined />}>上传附件（加油前）</Button> */}
                  {uploadButton}
                </Upload>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col span={12} pull={0}>
              <Form.Item
                getValueFromEvent={normFile}
                name="afterFileList"
                label="加油后"
                valuePropName="afterFileList"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
              >
                <Upload {...getOptions(afterFileList, 'after')} className={styles.uploadBtn}>
                  {uploadButton}
                  {/* <Button icon={<UploadOutlined />}>上传附件（加油后）</Button> */}
                </Upload>
              </Form.Item>
            </Col>
            <Col span={12} pull={0}>
              <Form.Item
                getValueFromEvent={normFile}
                name="attaFlieList"
                label="其他"
                valuePropName="attaFlieList"
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 18 }}
              >
                <Upload {...getOptions(attaFlieList, 'atta')} className={styles.uploadBtn}>
                  {uploadButton}
                  {/* <Button icon={<UploadOutlined />}>上传附件（其他）</Button> */}
                </Upload>
              </Form.Item>
            </Col>
          </Row>
          {pageType === 'view' ? (
            ''
          ) : (
            <div className={styles.flexBox}>
              <Button onClick={handleCancel} style={{ marginRight: 5 }}>
                取消
              </Button>
              <Button loading={loading} type="primary" htmlType="submit">
                保存
              </Button>
            </div>
          )}
        </Form>
      </Modal>
    </>
  );
};
export default AddForm;
