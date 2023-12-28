import { compare2Obj } from '@/utils/utils';
import { UploadOutlined } from '@ant-design/icons';
import type { InputRef, UploadProps } from 'antd';
import { message } from 'antd';
import { Button, Space, Upload } from 'antd';
import { Form, Row, Col, DatePicker, Input, InputNumber, Select, Modal } from 'antd';
import type { RcFile, UploadFile } from 'antd/lib/upload';
import { cloneDeep, concat, filter, isEmpty } from 'lodash';
import moment from 'moment';
import { useEffect, useRef, useState } from 'react';

const NodeInfo = ({
  readOnly,
  allPigType,
  allFeedType,
  nodeItem = {},
  updateItem,
  orderType,
}: any) => {
  const envHost = sessionStorage.getItem('host');
  const inputRef = useRef<InputRef>(null);
  const [form] = Form.useForm();
  const [uploadForm] = Form.useForm();
  const [goodsModalOpen, setGoodsModalOpen] = useState(false);
  const [attachmentModalOpen, setAttachmentModalOpen] = useState(false);
  const [diffObj, setDiffObj] = useState({}); // 区别字段
  const [view, setView] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [num, setNum] = useState(0);
  useEffect(() => {
    if (!isEmpty(updateItem)) {
      const compareObj = compare2Obj(nodeItem, updateItem);
      setDiffObj(compareObj);
      form.setFieldsValue({
        timeValue: updateItem?.timeValue ? moment(updateItem?.timeValue) : undefined,
        addressValue: updateItem?.addressValue,
        mileageValue: updateItem?.mileageValue,
        orderGoodsValue: updateItem?.orderGoodsValue,
        attachmentValue: JSON.stringify({
          attachmentValue: updateItem?.attachmentValue,
          outboundAttachmentValue: updateItem?.outboundAttachmentValue,
          mileageAttachmentValue: updateItem?.mileageAttachmentValue,
          transportAttachmentValue: updateItem?.transportAttachmentValue,
        }),
      });
    }
    const commonObj = !isEmpty(updateItem) ? updateItem : nodeItem;
    const newAttachment = concat(
      commonObj?.attachmentValue?.split(';') || [],
      commonObj?.outboundAttachmentValue?.split(';') || [],
      commonObj?.mileageAttachmentValue?.split(';') || [],
      commonObj?.transportAttachmentValue?.split(';') || [],
    );
    setNum(filter(newAttachment, (val) => !!val)?.length || 0);
    // form?.resetFields();

    uploadForm?.resetFields();
  }, [form, uploadForm, nodeItem, updateItem]);
  const oldAttachment = concat(
    nodeItem?.attachmentValue?.split(';') || [],
    nodeItem?.outboundAttachmentValue?.split(';') || [],
    nodeItem?.mileageAttachmentValue?.split(';') || [],
    nodeItem?.transportAttachmentValue?.split(';') || [],
  );
  const normFile = (e: any) => {
    if (Array.isArray(e)) {
      return e;
    }
    const fileList = e?.fileList?.map((val: any) => {
      if (!val.status || (val.status === 'done' && val.response && val.response?.code != 200)) {
        return {
          ...val,
          status: 'error',
          name: val.name,
          uid: val.uid,
          response: val.response?.msg ? val.response?.msg + '，请重新上传' : '上传失败，请重新上传',
          url: '',
        };
      } else if (val.status === 'done' && val.response?.code == 200) {
        return {
          ...val,
          status: 'done',
          name: val.name,
          uid: val.uid,
          value: val.response?.data?.id,
          url: val.response?.data?.filePath,
        };
      } else {
        return val;
      }
    });
    return fileList;
  };
  // 限制上传文件大小
  const beforeUpload = (file: RcFile, fileLists: any) => {
    const isLt20M = file.size / 1024 < 10240 * 2;
    if (!isLt20M) {
      message.error('单文件大小不超过20M!');
    }
    return isLt20M;
  };
  const handlePreview = async (file: UploadFile) => {
    if (!file.url) {
      file.url = file?.response?.data?.filePath;
    }
    setPreviewImage(file.url);
    setPreviewOpen(true);
  };
  const uploadProps: UploadProps = {
    disabled: readOnly || view,
    multiple: true,
    listType: 'picture-card',
    beforeUpload,
    onChange: (file) => {
      const { fileList } = file;
      if (fileList.some((val) => !val?.status || val?.status !== 'done')) return;
      fileList.forEach((val) => {
        if (val.status === 'done' && val.response && val.response?.code != 200) {
          message.error(val?.response?.msg || '上传失败');
        }
      });
    },
    accept: '.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif,.bmp',
    action: '/fileStorage/uploadFileBackId',
    onPreview: (file) => {
      handlePreview(file);
    },
  };
  const handleInitValue = (obj) => {
    return {
      mileageUpLoadFileInfoList:
        (obj?.mileageAttachmentValue &&
          obj?.mileageAttachmentValue?.split(';')?.map((val: any, i: any) => {
            return {
              uid: i,
              status: 'done',
              value: val,
              url: `${envHost}logistics/fileUploadBase/preview?id=${val}`,
            };
          })) ||
        [],
      outboundUpLoadFileInfoList:
        (obj?.outboundAttachmentValue &&
          obj?.outboundAttachmentValue?.split(';')?.map((val: any, i: any) => {
            return {
              uid: i,
              status: 'done',
              value: val,
              url: `${envHost}logistics/fileUploadBase/preview?id=${val}`,
            };
          })) ||
        [],
      transportUpLoadFileInfoList:
        (obj?.transportAttachmentValue &&
          obj?.transportAttachmentValue?.split(';')?.map((val: any, i: any) => {
            return {
              uid: i,
              status: 'done',
              value: val,
              url: `${envHost}logistics/fileUploadBase/preview?id=${val}`,
            };
          })) ||
        [],
      upLoadFileInfoList:
        (obj?.attachmentValue &&
          obj?.attachmentValue?.split(';')?.map((val: any, i: any) => {
            return {
              uid: i,
              status: 'done',
              value: val,
              url: `${envHost}logistics/fileUploadBase/preview?id=${val}`,
            };
          })) ||
        [],
    };
  };
  return (
    <>
      <Form
        style={{ width: '100%' }}
        form={form}
        name={`form_node_${nodeItem.id}`}
        initialValues={
          !isEmpty(updateItem)
            ? {
                timeValue: updateItem?.timeValue ? moment(updateItem?.timeValue) : undefined,
                addressValue: updateItem?.addressValue,
                mileageValue: updateItem?.mileageValue,
                orderGoodsValue: updateItem?.orderGoodsValue,
                attachmentValue: JSON.stringify({
                  attachmentValue: updateItem?.attachmentValue,
                  outboundAttachmentValue: updateItem?.outboundAttachmentValue,
                  mileageAttachmentValue: updateItem?.mileageAttachmentValue,
                  transportAttachmentValue: updateItem?.transportAttachmentValue,
                }),
              }
            : undefined
        }
      >
        <Row gutter={[0, 0]} className="grid-row">
          {nodeItem.timeRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div />
              </Col>
              <Col className="border-row" span={8}>
                <div>时间：{nodeItem?.timeValue || '-'}</div>
              </Col>
              <Col className="border-row" span={8}>
                <Form.Item
                  name="timeValue"
                  className={
                    Object.prototype.hasOwnProperty.call(diffObj, 'timeValue') ? 'diffKey' : ''
                  }
                >
                  <DatePicker
                    id="timeValue"
                    disabled={readOnly}
                    style={{ width: '100%' }}
                    showTime={true}
                  />
                </Form.Item>
              </Col>
            </>
          ) : null}
          {nodeItem.addressRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div />
              </Col>
              <Col className="border-row" span={8}>
                <div>地点：{nodeItem?.addressValue || '-'}</div>
              </Col>
              <Col className="border-row" span={8}>
                <Form.Item
                  name="addressValue"
                  className={
                    Object.prototype.hasOwnProperty.call(diffObj, 'addressValue') ? 'diffKey' : ''
                  }
                >
                  <Input placeholder="请输入" style={{ width: '100%' }} disabled={readOnly} />
                </Form.Item>
              </Col>
            </>
          ) : null}
          {nodeItem.mileageRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div>{nodeItem.nodeDesc}</div>
              </Col>
              <Col className="border-row" span={8}>
                <div>码表：{nodeItem?.mileageValue || '-'}</div>
              </Col>
              <Col className="border-row" span={8}>
                <Form.Item
                  name="mileageValue"
                  className={
                    Object.prototype.hasOwnProperty.call(diffObj, 'mileageValue') ? 'diffKey' : ''
                  }
                >
                  <InputNumber
                    style={{ width: '100%' }}
                    min={0}
                    placeholder="请输入"
                    disabled={readOnly}
                  />
                </Form.Item>
              </Col>
            </>
          ) : null}
          {nodeItem.orderGoodsRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div />
              </Col>
              <Col className="border-row" span={8}>
                <div>货物：{nodeItem?.orderGoodsValue || '-'}</div>
              </Col>
              <Col className="border-row" span={8}>
                <Form.Item
                  name="orderGoodsValue"
                  className={
                    Object.prototype.hasOwnProperty.call(diffObj, 'orderGoodsValue')
                      ? 'diffKey'
                      : ''
                  }
                >
                  <Input
                    style={{ width: '100%' }}
                    placeholder="请输入,格式：'货物类型-数量-重量'"
                    disabled={readOnly}
                    ref={inputRef}
                    onFocus={() => {
                      setGoodsModalOpen(true);
                      inputRef.current?.blur();
                      setTimeout(() => {
                        // selectRef.current?.focus();
                      }, 0);
                    }}
                  />
                </Form.Item>
              </Col>
            </>
          ) : null}
          {nodeItem.attachmentRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div />
              </Col>
              <Col className="border-right" span={8}>
                <div>
                  附件：
                  {filter(oldAttachment, (val) => !!val)?.length ? (
                    <a
                      onClick={() => {
                        uploadForm?.setFieldsValue(handleInitValue(nodeItem));
                        setAttachmentModalOpen(true);
                        setView(true);
                      }}
                    >
                      查看：（{filter(oldAttachment, (val) => !!val)?.length}）
                    </a>
                  ) : (
                    '-'
                  )}
                </div>
              </Col>
              <Col className="border-right" span={8}>
                <Form.Item
                  name="attachmentValue"
                  className={
                    Object.prototype.hasOwnProperty.call(diffObj, 'attachmentValue') ||
                    Object.prototype.hasOwnProperty.call(diffObj, 'outboundAttachmentValue') ||
                    Object.prototype.hasOwnProperty.call(diffObj, 'transportAttachmentValue') ||
                    Object.prototype.hasOwnProperty.call(diffObj, 'mileageAttachmentValue')
                      ? 'diffKey'
                      : ''
                  }
                >
                  <div>
                    附件：
                    <a
                      onClick={() => {
                        const values = JSON.parse(form?.getFieldValue('attachmentValue') || '{}');
                        const commonObj = Object.values(values)?.filter((val) => val)?.length
                          ? values
                          : nodeItem;
                        // const commonObj = values;
                        uploadForm?.setFieldsValue(handleInitValue(commonObj));
                        setAttachmentModalOpen(true);
                        setView(false);
                      }}
                    >
                      修改{num ? `：（${num}）` : ''}
                    </a>
                    <Input style={{ display: 'none' }} />
                  </div>
                </Form.Item>
              </Col>
            </>
          ) : null}
        </Row>
      </Form>
      {/* 修改节点货物 */}
      <Modal
        title="修改货物"
        visible={goodsModalOpen}
        centered
        destroyOnClose
        width={900}
        footer={null}
        onCancel={() => setGoodsModalOpen(false)}
      >
        <Form.Provider
          onFormFinish={(name, { values, forms }) => {
            if (name !== 'node__goods') return;
            const copyForms = cloneDeep(forms);
            delete copyForms.node__goods;
            const goodsList = [];
            for (const key in copyForms) {
              if (Object.prototype.hasOwnProperty.call(copyForms, key)) {
                const ele = copyForms[key];
                const obj = ele.getFieldsValue();
                goodsList.push(`${obj.goodsType}-${obj.goodsNumber}头/袋-${obj.goodsAvgWeight}KG`);
              }
            }
            form?.setFieldsValue({
              orderGoodsValue: goodsList.join(','),
            });
            setGoodsModalOpen(false);
          }}
        >
          <Form style={{ width: '100%' }} name="node__goods">
            {nodeItem?.orderGoodsValue?.split(',')?.map((val: any, i: any) => {
              const item = val?.split('-');
              const updateOrderGoodsValue = form?.getFieldValue('orderGoodsValue');
              const updateOrderGoodsSplitValue = updateOrderGoodsValue?.split(',');
              const updateIt = updateOrderGoodsSplitValue?.[i]?.split('-');
              const initValues = updateOrderGoodsValue ? updateIt : item;
              return (
                <Form
                  style={{ width: '100%' }}
                  name={`node__goods_${item?.[0]}`}
                  key={val + i}
                  initialValues={
                    initValues?.length
                      ? {
                          goodsType: initValues?.[0],
                          goodsNumber: initValues?.[1]?.substr(0, initValues?.[1]?.length - 3),
                          goodsAvgWeight: initValues?.[2]?.substr(0, initValues?.[2]?.length - 2),
                        }
                      : undefined
                  }
                >
                  <Space style={{ alignItems: 'baseline' }}>
                    <Form.Item name="goodsType">
                      <Select
                        showSearch
                        placeholder="货物类型"
                        options={orderType == '1' ? allFeedType : allPigType}
                        fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                        style={{ width: '200px' }}
                      />
                    </Form.Item>

                    <span>-</span>
                    <Form.Item name="goodsNumber">
                      <InputNumber
                        style={{ width: '100%' }}
                        disabled={orderType == '1'}
                        min={0}
                        placeholder="请输入"
                      />
                    </Form.Item>

                    <span>头/袋-</span>
                    <Form.Item name="goodsAvgWeight">
                      <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
                    </Form.Item>

                    <span>KG</span>
                  </Space>
                </Form>
              );
            })}
            <Form.Item className="footer">
              <Space>
                <Button type="default" onClick={() => setGoodsModalOpen(false)}>
                  取消
                </Button>
                <Button type="primary" htmlType="submit">
                  确认
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Form.Provider>
      </Modal>
      {/* 修改节点附件 */}
      <Modal
        title="修改附件"
        visible={attachmentModalOpen}
        centered
        destroyOnClose
        width={900}
        footer={null}
        onCancel={() => setAttachmentModalOpen(false)}
      >
        <Form.Provider
          onFormFinish={(name, { values, forms }) => {
            if (name !== 'node__attachment') return;
            const {
              mileageUpLoadFileInfoList,
              outboundUpLoadFileInfoList,
              transportUpLoadFileInfoList,
              upLoadFileInfoList,
            } = values;
            const copyForms = cloneDeep(forms);
            delete copyForms.node__goods;
            const attachmentObj = {
              mileageAttachmentValue:
                mileageUpLoadFileInfoList.map((val: any) => val?.value || '')?.join(';') ||
                undefined,
              outboundAttachmentValue:
                outboundUpLoadFileInfoList.map((val: any) => val?.value || '')?.join(';') ||
                undefined,
              transportAttachmentValue:
                transportUpLoadFileInfoList.map((val: any) => val?.value || '')?.join(';') ||
                undefined,
              attachmentValue:
                upLoadFileInfoList.map((val: any) => val?.value || '')?.join(';') || undefined,
            };
            form?.setFieldsValue({
              attachmentValue: JSON.stringify(attachmentObj),
            });
            setNum(
              concat(
                mileageUpLoadFileInfoList,
                outboundUpLoadFileInfoList,
                transportUpLoadFileInfoList,
                upLoadFileInfoList,
              )?.length,
            );
            setAttachmentModalOpen(false);
          }}
        >
          <Form style={{ width: '100%' }} name="node__attachment" form={uploadForm}>
            <Form.Item
              name="mileageUpLoadFileInfoList"
              valuePropName="fileList"
              getValueFromEvent={normFile}
            >
              <Upload name="file" {...uploadProps}>
                <UploadOutlined />
                码表图
              </Upload>
            </Form.Item>
            <Form.Item
              name="outboundUpLoadFileInfoList"
              valuePropName="fileList"
              getValueFromEvent={normFile}
            >
              <Upload name="file" {...uploadProps}>
                <UploadOutlined />
                出库单
              </Upload>
            </Form.Item>
            <Form.Item
              name="transportUpLoadFileInfoList"
              valuePropName="fileList"
              getValueFromEvent={normFile}
            >
              <Upload name="file" {...uploadProps}>
                <UploadOutlined />
                运输/行程单
              </Upload>
            </Form.Item>

            <Form.Item
              name="upLoadFileInfoList"
              valuePropName="fileList"
              getValueFromEvent={normFile}
            >
              <Upload name="file" {...uploadProps}>
                <UploadOutlined />
                其他图片
              </Upload>
            </Form.Item>

            {view || readOnly ? null : (
              <Form.Item className="footer">
                <Space>
                  <Button type="default" onClick={() => setAttachmentModalOpen(false)}>
                    取消
                  </Button>
                  <Button type="primary" htmlType="submit">
                    确认
                  </Button>
                </Space>
              </Form.Item>
            )}
          </Form>
        </Form.Provider>
      </Modal>
      <Modal
        visible={previewOpen}
        title="附件预览"
        width={800}
        footer={null}
        zIndex={999999}
        onCancel={() => setPreviewOpen(false)}
      >
        <img alt="example" style={{ width: '100%' }} src={previewImage} />
      </Modal>
    </>
  );
};
export default NodeInfo;
