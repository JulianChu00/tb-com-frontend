import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import { queryAllCompany } from '@/services/Freight';
import {
  addDataAbnormalManage,
  getOrderDetailInfo,
  getTransportDetialByNo,
  getTransportOrderDetailInfo,
} from '@/services/Logistics';
import { Button, Col, Empty, Form, Input, message, Modal, Row, Select, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import '../index.less';
import { cloneDeep, isEmpty, merge } from 'lodash';
import moment from 'moment';
import Order from './Order';
import TransportOrder from './TransportOrder';
import { json } from 'express';

const AbnormalApply = ({
  applyModalOpen,
  setApplyModalOpen,
  readOnly,
  row,
  setRow,
  refreshData,
}: any) => {
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [MileageAndFeeForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState<any>([]);
  const [allCompany, setAllCompany] = useState([]);
  const [allRegions, setAllRegions] = useState([]); // 所有归属大区
  const [orderTypeOption, setOrderTypeOption] = useState([]);
  const [allPigType, setAllPigType] = useState([]); // 所有生猪类型下拉
  const [allFeedType, setAllFeedType] = useState([]); // 所有饲料类型下拉
  const [detail, setDetail] = useState({});
  const [updateDetail, setUpdateDetail] = useState({});
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [costCenter, setCostCenter] = useState({});
  const [loadingFarm, setLoadingFarm] = useState<any>({});
  const [unloadingFarm, setUnloadingFarm] = useState<any>({});
  const [docType, setDocType] = useState('');

  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { order_type = [], goods_type_pig = [], goods_type_feed = [] } = allDicts;
    setOrderTypeOption(order_type);
    setAllPigType(goods_type_pig);
    setAllFeedType(goods_type_feed);
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      if (res.code === 200) {
        setAllLevelLoadingFactory(res.data);
      } else {
        setAllLevelLoadingFactory([]);
      }
    });
  };
  // 获取运费归属下拉
  const getCompanyOptions = () => {
    queryAllCompany().then((res: any) => {
      if (res.code == 200) {
        setAllCompany(res.data);
      }
    });
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        const data: any = res.data || [];
        data?.forEach((item: any) => {
          item.value = `${item.deptId}`;
          item.label = item.deptName;
        });
        setAllRegions(data);
      }
    });
  };
  useEffect(() => {
    getListByDict();
    getAllFactory();
    getCompanyOptions();
    getUserRegionList();
  }, []);
  useEffect(() => {
    if (row) {
      setDocType(row?.applyType);
      setDetail(JSON.parse(row?.beforeApplyParams || '{}'));
      setUpdateDetail(JSON.parse(row?.afterApplyParams || '{}'));
      // console.log('row.afterApplyParams', JSON.parse(row?.afterApplyParams || '{}'));
    }
  }, [row]);
  useEffect(() => {
    form?.resetFields();
    MileageAndFeeForm?.resetFields();
  }, [docType]);

  const handleCancel = () => {
    searchForm?.resetFields();
    setDocType('');
    setRow({});
    setApplyModalOpen(false);
  };
  const onSearchFinish = async (values: any) => {
    const { docType: type, docNo } = values;
    setLoading(true);
    try {
      const res: any =
        type == '1'
          ? await getOrderDetailInfo({ orderNo: docNo })
          : await getTransportDetialByNo({
              transportOrderNo: docNo,
            });
      setLoading(false);

      if (res.code != 200) {
        message.error(res.msg);
        return;
      }
      setDetail(res?.data || {});
      setDocType(type);
    } catch (error: any) {
      setLoading(false);
      setDocType('');
      console.log(error);
      message.error(error);
    }
  };
  const orderProps = {
    orderTypeOption,
    allLevelLoadingFactory,
    allRegions,
    allCompany,
    allPigType,
    allFeedType,
    detail,
    setLoadingFarm,
    setUnloadingFarm,
    readOnly,
    updateDetail,
  };
  const transportOrderProps = {
    orderTypeOption,
    allLevelLoadingFactory,
    allRegions,
    allCompany,
    allPigType,
    allFeedType,
    detail,
    setCostCenter,
    readOnly,
    updateDetail,
  };
  return (
    <>
      <Modal
        title="单据异常处理申请"
        width={1000}
        maskClosable={false}
        destroyOnClose={true}
        visible={applyModalOpen}
        footer={null}
        onCancel={handleCancel}
      >
        {readOnly ? null : (
          <Form
            style={{ marginBottom: 10 }}
            name="basic"
            form={searchForm}
            layout="inline"
            onFinish={onSearchFinish}
            autoComplete="off"
          >
            <Form.Item
              label="单据类型"
              name="docType"
              rules={[{ required: true, message: '请选择单据类型' }]}
            >
              <Select
                style={{ width: 120 }}
                placeholder="请选择"
                allowClear={true}
                options={[
                  {
                    value: '1',
                    label: '订单',
                  },
                  {
                    value: '2',
                    label: '运输单',
                  },
                ]}
              />
            </Form.Item>

            <Form.Item
              label="单据号"
              name="docNo"
              rules={[{ required: true, message: '请输入单据号' }]}
            >
              <Input style={{ minWidth: 300 }} placeholder="请输入" allowClear={true} />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit">
                查询单据
              </Button>
            </Form.Item>
          </Form>
        )}
        <Spin spinning={loading}>
          {docType || readOnly ? (
            <Row gutter={[10, 0]}>
              <Col span={2}>
                <span style={{ color: '#ff4d4f' }}>* </span>修改内容
              </Col>
              <Col span={22}>
                <Form.Provider
                  onFormFinish={(name, { values, forms }) => {
                    if (name !== 'base') return;
                    const copyData: any = cloneDeep(detail);
                    // console.log('copyData', copyData);

                    const goodsList: any = [];
                    const nodeList: any = [];
                    for (const key in forms) {
                      if (Object.prototype.hasOwnProperty.call(forms, key)) {
                        const ele = forms[key];
                        const splitArr = key.split('_');
                        if (key.includes('form_goods')) {
                          goodsList.push({
                            ...ele.getFieldsValue(),
                            id: splitArr?.[splitArr.length - 1],
                          });
                        } else if (key.includes('form_node')) {
                          nodeList.push({
                            ...ele.getFieldsValue(),
                            id: splitArr?.[splitArr.length - 1],
                          });
                        }
                      }
                    }
                    let new_data;
                    // console.log('docType', docType);

                    if (docType == '1') {
                      const base = forms?.base?.getFieldsValue();
                      const baseInfo = {
                        ...forms?.base?.getFieldsValue(),
                        loadingFarm: loadingFarm?.label,
                        loadingFarmId: loadingFarm?.value,
                        loadingFarmDesc: loadingFarm?.desc,
                        unloadingFarm: unloadingFarm?.label,
                        unloadingFarmId: unloadingFarm?.value,
                        unloadingFarmDesc: unloadingFarm?.desc,
                        deptName: allRegions.find((val: any) => val.deptId == base?.deptNo)
                          ?.deptName,
                        orderTypeDesc: orderTypeOption.find(
                          (val: any) => val.dictValue == base?.orderType,
                        )?.dictLabel,
                        freightAttribution: allCompany.find(
                          (val: any) => val.depId == base?.freightAttributionId,
                        )?.depName,
                        loadingTime: base?.loadingTime
                          ? moment(base?.loadingTime).format('YYYY-MM-DD HH:mm:ss')
                          : undefined,
                      };
                      const new_goods = copyData?.orderGoods?.map((val: any) => {
                        const cur = goodsList?.find((it: any) => it.id == val.id);
                        return merge(val, cur);
                      });
                      new_data = {
                        ...copyData,
                        orderInfo: merge(copyData?.orderInfo || {}, baseInfo),
                        orderGoods: new_goods,
                      };
                    } else {
                      const MileageAndFeeInfo = forms?.form_MileageAndFee?.getFieldsValue();
                      const new_goods = copyData?.transportGoodsList?.map((val: any) => {
                        const cur = goodsList?.find((it: any) => it.id == val.id);
                        return merge(val, cur);
                      });
                      const new_node = copyData?.nodeRequiredList?.map((val: any) => {
                        const cur = nodeList?.find((it: any) => it.id == val.id);
                        return merge(val, cur);
                        // const attachmentValue = cur?.attachmentValue
                        //   ? JSON.parse(cur?.attachmentValue)
                        //   : undefined;
                        // const data = {
                        //   ...val,
                        //   ...cur,
                        //   timeValue: cur?.timeValue
                        //     ? moment(cur?.timeValue).format('YYYY-MM-DD HH:mm:ss')
                        //     : undefined,
                        //   attachmentValue:
                        //     attachmentValue == undefined
                        //       ? val.attachmentValue || ''
                        //       : attachmentValue.attachmentValue || '',
                        //   outboundAttachmentValue:
                        //     attachmentValue == undefined
                        //       ? val.outboundAttachmentValue || ''
                        //       : attachmentValue.outboundAttachmentValue || '',
                        //   transportAttachmentValue:
                        //     attachmentValue == undefined
                        //       ? val.transportAttachmentValue || ''
                        //       : attachmentValue.transportAttachmentValue || '',
                        //   mileageAttachmentValue:
                        //     attachmentValue == undefined
                        //       ? val.mileageAttachmentValue || ''
                        //       : attachmentValue.mileageAttachmentValue || '',
                        // };
                        // return {
                        //   ...val,
                        //   ...cur,
                        //   ...data,
                        // };



                        // return merge(val, {
                        //   ...cur,
                        //   timeValue: cur?.timeValue
                        //     ? moment(cur?.timeValue).format('YYYY-MM-DD HH:mm:ss')
                        //     : undefined,
                        //   attachmentValue:
                        //     JSON.parse(cur?.attachmentValue || '{}')?.attachmentValue || undefined,
                        //   outboundAttachmentValue:
                        //     JSON.parse(cur?.attachmentValue || '{}')?.outboundAttachmentValue ||
                        //     undefined,
                        //   transportAttachmentValue:
                        //     JSON.parse(cur?.attachmentValue || '{}')?.transportAttachmentValue ||
                        //     undefined,
                        //   mileageAttachmentValue:
                        //     JSON.parse(cur?.attachmentValue || '{}')?.mileageAttachmentValue ||
                        //     undefined,
                        // });
                      });
                      new_data = {
                        ...copyData,
                        mileageAndFeeInfo: {
                          ...copyData?.mileageAndFeeInfo,
                          freightInfo: merge(copyData?.mileageAndFeeInfo?.freightInfo, {
                            nodeRemark: MileageAndFeeInfo?.feeRemark,
                          }),
                          journeyInfo: merge(
                            copyData?.mileageAndFeeInfo?.journeyInfo,
                            MileageAndFeeInfo,
                          ),
                        },
                        nodeRequiredList: new_node,
                        transportGoodsList: new_goods,
                        transportOrderInfo: merge(copyData?.transportOrderInfo, {
                          ...costCenter,
                          transportInfo: MileageAndFeeInfo?.transportInfo,
                          freightAttributionId: MileageAndFeeInfo?.freightAttributionId,
                          freightAttribution: allCompany.find(
                            (val: any) => val.depId == MileageAndFeeInfo?.freightAttributionId,
                          )?.depName,
                        }),
                      };
                    }
                    setConfirmLoading(true);
                    // console.log('afterApplyParams', new_data);
                    // console.log('applyType', docType);
                    // console.log('beforeApplyParams', detail);
                    // console.log('orderNo', searchForm.getFieldValue('docNo'));

                    addDataAbnormalManage({
                      afterApplyParams: JSON.stringify(new_data),
                      applyType: docType,
                      beforeApplyParams: JSON.stringify(detail),
                      orderNo: searchForm.getFieldValue('docNo'),
                    })
                      .then((res: any) => {
                        setConfirmLoading(false);
                        if (res.code != 200) {
                          message.error(res.msg);
                          return;
                        }
                        message.success('提交成功');
                        setApplyModalOpen(false);
                        refreshData();
                      })
                      .catch((err) => {
                        message.error(err);
                        setConfirmLoading(false);
                      });
                  }}
                >
                  <Form
                    name="base"
                    form={form}
                    initialValues={
                      !isEmpty(updateDetail)
                        ? {
                            orderType: updateDetail?.orderInfo?.orderType,
                            loadingFarm:
                              updateDetail?.orderInfo?.loadingFarmDesc ||
                              updateDetail?.orderInfo?.loadingFarm,
                            unloadingFarm:
                              updateDetail?.orderInfo?.unloadingFarmDesc ||
                              updateDetail?.orderInfo?.unloadingFarm,
                            loadingTime: updateDetail?.orderInfo?.loadingTime
                              ? moment(updateDetail?.orderInfo?.loadingTime)
                              : undefined,
                            freightAttributionId: updateDetail?.orderInfo?.freightAttributionId,
                            deptNo: updateDetail?.orderInfo?.deptNo,
                            remark: updateDetail?.orderInfo?.remark,
                          }
                        : undefined
                    }
                    layout="inline"
                  >
                    {docType == '1' ? <Order {...orderProps} /> : null}
                    {docType == '2' ? <TransportOrder {...transportOrderProps} /> : null}
                    <Form.Item className="footer">
                      <Space>
                        {readOnly ? (
                          <Button type="primary" onClick={handleCancel}>
                            关闭
                          </Button>
                        ) : (
                          <>
                            <Button type="default" onClick={handleCancel}>
                              取消
                            </Button>
                            <Button type="primary" loading={confirmLoading} htmlType="submit">
                              确认
                            </Button>
                          </>
                        )}
                      </Space>
                    </Form.Item>
                  </Form>
                </Form.Provider>
              </Col>
            </Row>
          ) : (
            <Empty style={{ marginTop: 40 }} />
          )}
        </Spin>
      </Modal>
    </>
  );
};

export default AbnormalApply;
