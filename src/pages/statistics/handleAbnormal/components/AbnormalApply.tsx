import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import { queryAllCompany } from '@/services/Freight';
import {
  getOrderDetailInfo,
  getSapCostCenterList,
  getTransportOrderDetailInfo,
} from '@/services/Logistics';
import {
  Button,
  Cascader,
  Checkbox,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Spin,
} from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import type { InputRef } from 'antd';
import type { BaseSelectRef } from 'rc-select';
import '../index.less';

let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;
const AbnormalApply = ({ applyModalOpen, setApplyModalOpen }: any) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [unloadingFarm, setUnloadingFarm] = useState([]);
  const [lLoadingFarm, setLoadingFarm] = useState([]);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState<any>([]);
  const [allCompany, setAllCompany] = useState([]);
  const [allRegions, setAllRegions] = useState([]); // 所有归属大区
  const [orderTypeOption, setOrderTypeOption] = useState([]);
  const [allPigType, setAllPigType] = useState([]); // 所有生猪类型下拉
  const [allFeedType, setAllFeedType] = useState([]); // 所有饲料类型下拉
  const [detail, setDetail] = useState({});
  const inputRef = useRef<InputRef>(null);
  const selectRef = useRef<BaseSelectRef>(null);
  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [costModalOpen, setCostModalOpen] = useState(false);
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

  const handleCancel = () => {
    setApplyModalOpen(false);
  };
  const onSearchFinish = async (values: any) => {
    console.log('Finish:', values);
    const { docType: type, docNo } = values;
    setDocType(type);
    setLoading(true);
    try {
      const result: any =
        type == 'order'
          ? await getOrderDetailInfo({ orderNo: docNo })
          : await getTransportOrderDetailInfo({
              transportOrderNo: docNo,
            });
      setLoading(false);
      console.log(result);
      setDetail(result?.data || {});
    } catch (error: any) {
      setLoading(false);
      console.log(error);
      message.error(error);
    }
  };
  const onFormFinish = (values: any) => {
    console.log('Finish:', values);
    setApplyModalOpen(false);
  };
  // 选择装货场
  const changeLoadingFarm = (option: any) => {
    // const currentFarm: any = option?.slice(-1)?.[0];
    setLoadingFarm(option);
  };
  // 选择卸货场
  const changeUnloadingFarm = (option: any) => {
    // const currentFarm: any = option?.slice(-1)?.[0];
    setUnloadingFarm(option);
  };
  const fetch = (keyword: string, callback: any) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    currentValue = keyword;
    const fake = () => {
      setFetching(true);
      getSapCostCenterList({
        carrierId: detail?.transportOrderInfo?.carrierId,
        likeKey: keyword,
      })
        .then((res: any) => {
          if (res.code == 200) {
            if (currentValue === keyword) {
              const newData = res.data?.map((val: any) => {
                return {
                  ...val,
                  labelInValue: val.costCenter + ' ' + val.costCenterCode,
                };
              });
              callback(newData || []);
            }
          } else {
            message.error(res.msg);
            callback([]);
          }
        })
        .finally(() => {
          setFetching(false);
        });
    };
    timeout = setTimeout(fake, 500);
  };
  const handleSearch = (query: string) => {
    if (query) {
      fetch(query, (dataList) => {
        setOptions(dataList);
        // setFetching(false);
      });
    } else {
      setOptions([]);
    }
  };

  const handleChange = (newValue: string, option: any) => {
    console.log(option);
    const { costCenter, costCenterCode, profitCenter, profitCenterCode } = option || {};
    form?.setFieldValue('costCenter', costCenter);
    // const obj = {
    //   ...transportOrderInfo,
    //   costCenter,
    //   costCenterCode,
    //   profitCenter,
    //   profitCenterCode,
    // };
    // updateData(obj, 'transportOrderInfo');
  };
  const FeedGoods = ({ goodItem = {} }) => {
    return (
      <Form name={`form_${goodItem.id}`}>
        <Row gutter={[0, 0]} className="grid-row">
          {/* <Row gutter={[0, 10]}> */}
          <Col className="border-row" span={8}>
            <div>货物名称/类型</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{goodItem?.goodsType || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="goodsType">
              <Select
                showSearch
                placeholder="请选择"
                options={allFeedType}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
          {/* </Row> */}
          {/* <Row gutter={[0, 10]}> */}
          <Col className="border-row" span={8}>
            <div>饲料重量（KG）</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{goodItem?.goodsAvgWeight || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="goodsAvgWeight">
              <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          {/* <Row gutter={[0, 10]}> */}
          <Col className="border-row" span={8}>
            <div>耗损数</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{goodItem?.lossQuantity || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="lossQuantity">
              <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
            </Form.Item>
          </Col>
          {/* </Row> */}
          {/* <Row gutter={[0, 10]}> */}
          <Col className="border-row" span={8}>
            <div>备注说明（货物）</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{goodItem?.remark || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="goodsRemark">
              <Input style={{ width: '100%' }} placeholder="请输入" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    );
  };
  const PigGoods = ({ goodItem = {} }) => {
    return (
      <Form name={`form_${goodItem.id}`}>
        <Col className="border-row" span={8}>
          <div>货物名称/类型</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.goodsType || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="goodsType">
            <Select
              showSearch
              placeholder="请选择"
              options={allPigType}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              style={{ width: '100%' }}
            />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>猪只数量（头数）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.goodsNumber || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="goodsNumber">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>猪只均重（KG）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.goodsAvgWeight || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="goodsAvgWeight">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>死亡数（头）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.deathQuantity || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="deathQuantity">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>缺少数（头）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.lackQuantity || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="lackQuantity">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>备注说明（货物）</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{goodItem?.remark || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="goodsRemark">
            <Input placeholder="请输入" />
          </Form.Item>
        </Col>
      </Form>
    );
  };
  const NodeInfo = ({ nodeItem = {} }) => {
    return (
      <Form style={{ width: '100%' }} name={`form_${nodeItem.id}`}>
        <Row gutter={[0, 0]} className="grid-row">
          {nodeItem.timeRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div></div>
              </Col>
              <Col className="border-row" span={8}>
                <div>时间：{nodeItem?.timeValue || '-'}</div>
              </Col>
              <Col className="border-row" span={8}>
                <Form.Item name="timeValue">
                  <DatePicker id="timeValue" style={{ width: '100%' }} showTime={true} />
                </Form.Item>
              </Col>
            </>
          ) : null}
          {nodeItem.addressRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div></div>
              </Col>
              <Col className="border-row" span={8}>
                <div>地点：{nodeItem?.addressValue || '-'}</div>
              </Col>
              <Col className="border-row" span={8}>
                <Form.Item name="addressValue">
                  <Input placeholder="请输入" />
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
                <Form.Item name="mileageValue">
                  <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
                </Form.Item>
              </Col>
            </>
          ) : null}
          {nodeItem.orderGoodsRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div></div>
              </Col>
              <Col className="border-row" span={8}>
                <div>货物：{nodeItem?.orderGoodsValue || '-'}</div>
              </Col>
              <Col className="border-row" span={8}>
                <Form.Item name="orderType">
                  <Input style={{ width: '100%' }} placeholder="请输入" />
                </Form.Item>
              </Col>
            </>
          ) : null}
          {nodeItem.attachmentRequired == '1' ? (
            <>
              <Col className="border-right" span={8}>
                <div></div>
              </Col>
              <Col className="border-right" span={8}>
                <div>附件：{nodeItem?.attachmentValue || '-'}</div>
              </Col>
              <Col className="border-right" span={8}>
                <Form.Item name="orderType">
                  <Select
                    showSearch
                    placeholder="请选择"
                    allowClear
                    options={orderTypeOption}
                    fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                    filterOption={(input, option: any) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                  />
                </Form.Item>
              </Col>
            </>
          ) : null}
        </Row>
      </Form>
    );
  };
  const MileageAndFee = ({ transportOrderInfo = {}, mileageAndFeeInfo = {} }) => {
    return (
      <Row gutter={[0, 0]} className="grid-row">
        <Col className="border-row title-row" span={24}>
          <div style={{ textAlign: 'center' }}>里程（单位：KM）&费用（单位：元）信息</div>
        </Col>

        <Col className="border-row" span={8}>
          <div>运输单运费归属</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{transportOrderInfo?.freightAttribution || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="freightAttributionId">
            <Select
              showSearch
              placeholder=" 请选择或模糊搜索"
              options={allCompany}
              allowClear
              fieldNames={{ label: 'depName', value: 'depId' }}
              filterOption={(input, option: any) => {
                return option?.depName?.toLowerCase().includes(input.toLowerCase());
              }}
            />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>全程里程</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.fillInMileage || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="fillInMileage">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>重车里程</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.loadedVehicleMileage || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="loadedVehicleMileage">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>结算里程</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.settlementMileage || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="settlementMileage">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>全程导航里程</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.navigationMileage || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="navigationMileage">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>重车导航里程</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.loadedVehicleNavigationMileage || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="loadedVehicleNavigationMileage">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>GPS全程里程</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.gpsFullMileage || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="gpsFullMileage">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>GPS重车里程</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.gpsLoadedVehicleMileage || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="gpsLoadedVehicleMileage">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>成本中心</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{transportOrderInfo?.costCenter || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="costCenter">
            <Input
              placeholder="支持模糊查询选择"
              style={{ width: '100%' }}
              readOnly
              ref={inputRef}
              onFocus={() => {
                setCostModalOpen(true);
                inputRef.current?.blur();
                setTimeout(() => {
                  selectRef.current?.focus();
                }, 0);
              }}
              value={
                transportOrderInfo.costCenterCode
                  ? transportOrderInfo.costCenter + ' ' + transportOrderInfo.costCenterCode
                  : undefined
              }
            />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>里程备注</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.journeyInfo?.nodeRemark || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="nodeRemark">
            <Input style={{ width: '100%' }} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>费用备注</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.freightInfo?.nodeRemark || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="nodeRemark">
            <Input style={{ width: '100%' }} placeholder="请输入" />
          </Form.Item>
        </Col>

        <Col className="border-row" span={8}>
          <div>运输单备注</div>
        </Col>
        <Col className="border-row" span={8}>
          <div>{mileageAndFeeInfo?.freightInfo?.transportInfo || '-'}</div>
        </Col>
        <Col className="border-row" span={8}>
          <Form.Item name="transportInfo">
            <Input style={{ width: '100%' }} placeholder="请输入" />
          </Form.Item>
        </Col>
      </Row>
    );
  };
  const OrderUpdate = () => {
    return (
      <>
        <Row gutter={[0, 0]} className="grid-row">
          <Col className="border-row title-row" span={8}>
            <div>允许修改项</div>
          </Col>
          <Col className="border-row title-row" span={8}>
            <div>当前值</div>
          </Col>
          <Col className="border-row title-row" span={8}>
            <div>修改值</div>
          </Col>

          <Col className="border-row" span={8}>
            <div>业务类型</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{detail?.orderInfo?.orderTypeDesc || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="orderType">
              <Select
                showSearch
                placeholder="请选择"
                allowClear
                options={orderTypeOption}
                fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                filterOption={(input, option: any) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
              />
            </Form.Item>
          </Col>

          <Col className="border-row" span={8}>
            <div>装货场</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{detail?.orderInfo?.loadingFarmDesc || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="loadingFarm">
              <Cascader
                style={{ width: '100%' }}
                options={allLevelLoadingFactory}
                onChange={(value, option) => changeLoadingFarm(option)}
                placeholder="选择或模糊搜索"
                showSearch
                changeOnSelect
              />
            </Form.Item>
          </Col>

          <Col className="border-row" span={8}>
            <div>卸货场</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{detail?.orderInfo?.unloadingFarmDesc || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="UnloadingFarm">
              <Cascader
                style={{ width: '100%' }}
                options={allLevelLoadingFactory}
                onChange={(value, option) => changeUnloadingFarm(option)}
                placeholder="选择或模糊搜索"
                showSearch
                changeOnSelect
              />
            </Form.Item>
          </Col>

          <Col className="border-row" span={8}>
            <div>装货时间</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{detail?.orderInfo?.loadingTime || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="loadingTime">
              <DatePicker id="loadingTime" style={{ width: '100%' }} showTime={true} />
            </Form.Item>
          </Col>

          <Col className="border-row" span={8}>
            <div>订单运费归属</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{detail?.orderInfo?.freightAttribution || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="freightAttributionId">
              <Select
                showSearch
                placeholder=" 请选择或模糊搜索"
                options={allCompany}
                allowClear
                fieldNames={{ label: 'depName', value: 'depId' }}
                filterOption={(input, option: any) => {
                  return option?.depName?.toLowerCase().includes(input.toLowerCase());
                }}
              />
            </Form.Item>
          </Col>

          <Col className="border-row" span={8}>
            <div>归属大区</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{detail?.orderInfo?.deptName || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="belongRegionId">
              <Select
                showSearch
                placeholder="请选择"
                allowClear
                options={allRegions}
                filterOption={(input, option: any) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
              />
            </Form.Item>
          </Col>

          <Col className="border-row" span={8}>
            <div>备注说明（订单）</div>
          </Col>
          <Col className="border-row" span={8}>
            <div>{detail?.orderInfo?.remark || '-'}</div>
          </Col>
          <Col className="border-row" span={8}>
            <Form.Item name="remark">
              <Input placeholder="请输入" />
            </Form.Item>
          </Col>

          <Col className="border-row title-row" span={24}>
            <div style={{ textAlign: 'center' }}>订单货物</div>
          </Col>
        </Row>
        {detail?.orderGoods?.map((val: any) => {
          return detail?.orderInfo?.orderType == '1' ? (
            <FeedGoods key={val.id} goodItem={val} />
          ) : (
            <PigGoods key={val.id} goodItem={val} />
          );
        })}
        <div style={{ color: 'red', marginTop: 10 }}>
          注意：对需要处理的进行修改，订单的基础信息修改会将对应的运输单中的基础信息也同步更新，如果一个订单有多个运输单，则全部会进行更新！！！
        </div>
      </>
    );
  };
  const TransportOrderUpdate = () => {
    return (
      <>
        {/* <Row gutter={[0, 0]} className="grid-row"> */}
        <Col className="border-row title-row" span={8}>
          <div>允许修改项</div>
        </Col>
        <Col className="border-row title-row" span={8}>
          <div>当前值</div>
        </Col>
        <Col className="border-row title-row" span={8}>
          <div>修改值</div>
        </Col>
        {/* </Row> */}
        {detail?.nodeRequiredList?.map((val: any) => {
          return <NodeInfo key={val.id} nodeItem={val} />;
        })}

        <Col className="border-row title-row" span={24}>
          <div style={{ textAlign: 'center' }}>核对后货物</div>
        </Col>

        {detail?.transportGoodsList?.map((val: any) => {
          return detail?.orderInfo?.orderType == '1' ? (
            <FeedGoods key={val.id} goodItem={val} />
          ) : (
            <PigGoods key={val.id} goodItem={val} />
          );
        })}

        <MileageAndFee
          transportOrderInfo={detail?.transportOrderInfo}
          mileageAndFeeInfo={detail?.mileageAndFeeInfo}
        />

        <div style={{ color: 'red', marginTop: 10 }}>
          注意：运输单中从订单同步的数据，通过对订单进行处理。此处只会针对运输单中自有的数据异常进行处理申请，通过审批后自动生效！！！
        </div>
      </>
    );
  };
  return (
    <>
      <Modal
        title="单据异常处理申请"
        width={1000}
        maskClosable={false}
        visible={applyModalOpen}
        footer={null}
        onCancel={handleCancel}
      >
        <Form
          style={{ marginBottom: 10 }}
          name="basic"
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
                  value: 'order',
                  label: '订单',
                },
                {
                  value: 'transport',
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
            <Input placeholder="请输入" allowClear={true} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit">
              查询单据
            </Button>
          </Form.Item>
        </Form>
        <Spin spinning={loading}>
          {docType ? (
            <Row gutter={[10, 0]}>
              <Col span={2}>
                <span style={{ color: '#ff4d4f' }}>* </span>修改内容
              </Col>
              <Col span={22}>
                <Form.Provider
                  onFormChange={(name, { changedFields, forms }) => {
                    console.log('onFormChange=============>', name, changedFields, forms);
                    // const { form_207696 } = forms;
                    // const goods = form_207696.getFieldValue('users');
                    // if (name === 'userForm') {
                    //   const { basicForm } = forms;
                    //   const users = basicForm.getFieldValue('users') || [];
                    //   basicForm.setFieldsValue({ users: [...users, values] });
                    //   setOpen(false);
                    // }
                  }}
                  onFormFinish={(name, { values, forms }) => {
                    const { form_207696 } = forms;
                    const goods = form_207696.getFieldsValue();
                    console.log('onFormFinish============>', name, values, forms, goods);
                    // if (name === 'userForm') {
                    //   const { basicForm } = forms;
                    //   const users = basicForm.getFieldValue('users') || [];
                    //   basicForm.setFieldsValue({ users: [...users, values] });
                    //   setOpen(false);
                    // }
                  }}
                >
                  <Form name="body" form={form} layout="inline" onFinish={onFormFinish}>
                    {docType == 'order' ? <OrderUpdate /> : null}
                    {docType == 'transport' ? <TransportOrderUpdate /> : null}
                    <Form.Item className="footer">
                      <Space>
                        <Button type="default" onClick={handleCancel}>
                          取消
                        </Button>
                        <Button type="primary" htmlType="submit">
                          确认
                        </Button>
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
      {/* 选择成本中心 */}
      <Modal
        title="选择成本中心"
        visible={costModalOpen}
        centered
        destroyOnClose
        width={900}
        onOk={() => setCostModalOpen(false)}
        onCancel={() => setCostModalOpen(false)}
      >
        <Select
          style={{ width: '100%' }}
          placeholder="支持模糊查询选择"
          showSearch
          labelInValue
          autoFocus
          ref={selectRef}
          allowClear={false}
          defaultActiveFirstOption={false}
          showArrow={false}
          filterOption={(input, option) =>
            (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
          }
          onSearch={(value) => handleSearch(value)}
          onChange={handleChange}
          notFoundContent={fetching ? <Spin size="small" /> : null}
          fieldNames={{ label: 'labelInValue', value: 'costCenterCode' }}
          options={options}
        />
      </Modal>
    </>
  );
};

export default AbnormalApply;
