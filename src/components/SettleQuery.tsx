import { getAllLevelLoadingFactory, getOwnRoleRegionList } from '@/services/Common';
import { getSapCostCenterList } from '@/services/Logistics';
import { DATE_RANGE } from '@/utils/common';
import { CloseCircleOutlined, SearchOutlined } from '@ant-design/icons';
import {
  Drawer,
  Space,
  Button,
  Form,
  Row,
  Col,
  DatePicker,
  Input,
  Select,
  Spin,
  message,
  Cascader,
} from 'antd';
import { filter, isElement, isEmpty, uniq, without } from 'lodash';
import moment from 'moment';
import React, { useEffect, useState } from 'react';

let queryTimeout: ReturnType<typeof setTimeout> | null;
let currentQueryValue: string;
const queryParamsMap = [
  {
    label: '大区',
    name: 'dept',
    value: [],
  },
  {
    label: '账期',
    name: 'settleMonth',
    value: [],
  },
  {
    label: '订单号',
    name: 'orderNo',
    value: '',
  },
  {
    label: '成本中心',
    name: 'costCenter',
    value: [],
  },
  {
    label: '结算单号',
    name: 'settleNo',
    value: '',
  },
  {
    label: '借贷项发票编码',
    name: 'debitCreditInvoiceCode',
    value: '',
  },
  {
    label: '装货场',
    name: 'loadingFarm',
    value: '',
  },
  {
    label: '卸货场',
    name: 'unloadingFarm',
    value: '',
  },
  {
    label: '车牌号',
    name: 'plateNumber',
    value: [],
  },
  {
    label: '运费归属',
    name: 'freightAttributionIdList',
    value: [],
  },
  {
    label: '装货时间',
    name: 'loadingTime',
    value: [],
  },
  {
    label: '结算时间',
    name: 'settleTime',
    value: [],
  },
  {
    label: '选择节点',
    name: 'stateDesc',
    value: [],
  },
  {
    label: '节点操作时间',
    name: 'stateOperateTime',
    value: [],
  },
  {
    label: '车辆类型',
    name: 'carTypeCodeList',
    value: [],
  },
  {
    label: '车辆属性',
    name: 'carParentPropertyCodeList',
    value: [],
  },
  {
    label: '车辆用途',
    name: 'carChildPropertyCodeList',
    value: [],
  },
  {
    label: '业务类型',
    name: 'bizTypeCodeList',
    value: [],
  },
  {
    label: '管理公司',
    name: 'manageCompanyCodeList',
    value: [],
  },
  {
    label: '运输单时间',
    name: 'transportCreateTime',
    value: [],
  },
  {
    label: '是否特殊结算',
    name: 'specialAmountFlag',
    value: '',
  },
];

export const SettleQuery = ({
  type,
  open,
  setOpen,
  handleReset,
  handleSubmit,
  settleQueryForm,
  carCodeList,
  allCarrier,
  stateDescList,
  carTypeList,
  carSubAttributeList,
  orderTypeList,
  companyList,
  carAttributeList,
  setUnloadingFarm,
  setLoadingFarm,
  refreshData,
  stateCodeList,
  settleNo,
}: any) => {
  const [deptList, setDeptList] = useState([]); //组织&部门列表

  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [oldQueryString, setOldQueryString] = useState('');
  const [queryString, setQueryString] = useState('');
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]);
  const fetch = (keyword: string, carrierId: any, callback: any) => {
    if (queryTimeout) {
      clearTimeout(queryTimeout);
      queryTimeout = null;
    }
    currentQueryValue = keyword;
    const fake = () => {
      getSapCostCenterList({
        // carrierId: carrierId,
        likeKey: keyword,
      })
        .then((res: any) => {
          if (res.code == 200) {
            if (currentQueryValue === keyword) {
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
    queryTimeout = setTimeout(fake, 500);
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  const handleSearch = (query: string, row: any) => {
    if (query) {
      setFetching(true);
      fetch(query, row.carrierId, (dataList: any) => {
        setOptions(dataList);
        // row.options = dataList;
        setFetching(false);
      });
    } else {
      setOptions([]);
    }
  };
  const handleQueryString = ({ title, inputType, label, data }: any) => {
    let str = oldQueryString
      ?.split('，')
      ?.filter((it) => !it.includes(title))
      ?.join('，');
    if (str) str += '，';
    if (inputType == 'date' && !isEmpty(filter(data, (o) => !!o))) {
      str += `${title}：${data[0]}～${data[1]}，`;
    } else if (inputType == 'input' && data?.trim()) {
      str += `${title}：${data?.trim()}，`;
    } else if (inputType == 'select' && !isEmpty(data)) {
      str += `${title}：${data?.map((val: any) => val[label])?.toString()}，`;
    }
    setOldQueryString(str?.slice(0, str.length - 1));
  };
  const init = () => {
    let str = '';
    if (settleNo) {
      str += `结算单号：${settleNo}`;
    } else if (stateCodeList) {
      str += `选择节点：${stateCodeList.map((val: any) => val[1]).toString()}`;
    } else {
      str = `结算时间：${moment().startOf('month').format('YYYY-MM-DD')}～${moment().format(
        'YYYY-MM-DD',
      )}`;
    }
    setOldQueryString(str);
    setQueryString(str);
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
  // 删除单个查询参数
  const handleDeleteParams = (it: any) => {
    const paramsLabel = it.split('：')[0];
    const queryStringList = queryString.split('，') || [];
    const new_queryString = queryStringList.filter((item) => item.split('：')[0] !== paramsLabel);
    setQueryString(new_queryString.join('，'));
    setOldQueryString(new_queryString.join('，'));

    const paramsObj = queryParamsMap.find((item) => item.label === paramsLabel);
    let paramsValue = paramsObj?.value;
    let paramsName = paramsObj?.name;
    settleQueryForm?.setFieldsValue({ [paramsName]: paramsValue });
    if (paramsLabel === '装货场') {
      setLoadingFarm([]);
    } else if (paramsLabel === '卸货场') {
      setUnloadingFarm([]);
    }
    refreshData();
  };
  useEffect(() => {
    init();
    getAllFactory();
    getUserRegionList();
  }, []);
  return (
    <>
      <Space
        style={{
          // display: 'flex',
          // justifyContent: 'space-between',
          // alignItems: 'center',
          backgroundColor: '#fff',
          padding: '10px 16px 0',
          width: '100%',
        }}
      >
        <Button
          type="primary"
          icon={<SearchOutlined />}
          onClick={() => {
            setOpen(true);
          }}
        >
          设置筛选条件
        </Button>
        <div>
          当前查询条件：
          {queryString
            ? queryString.split('，').map((it, index) => {
                return (
                  <span style={{ position: 'relative' }}>
                    <span>{it.split('：')[0]}</span>【
                    <span style={{ color: '#1890ff', fontWeight: 'bold' }}>
                      {it.split('：')[1]}
                    </span>
                    】
                    <CloseCircleOutlined
                      onClick={() => {
                        handleDeleteParams(it);
                      }}
                      style={{
                        position: 'absolute',
                        top: '-5px',
                        right: index === queryString.split('，').length - 1 ? '-5px' : '8px',
                        color: 'red',
                      }}
                    />
                    <span
                      style={{
                        display:
                          index === queryString.split('，').length - 1 ? 'none' : 'inline-block',
                      }}
                    >
                      ，
                    </span>
                  </span>
                );
              })
            : '-'}
          {/* {queryString || '-'} */}
        </div>
      </Space>
      <Drawer
        title="设置筛选条件"
        forceRender
        width={720}
        onClose={() => setOpen(false)}
        visible={open}
        bodyStyle={{ paddingBottom: 80 }}
        extra={
          <Space>
            <Button
              onClick={() => {
                init();
                handleReset();
                setOpen(false);
              }}
            >
              重置
            </Button>
            <Button
              onClick={() => {
                setQueryString(oldQueryString);
                handleSubmit();
                setOpen(false);
              }}
              type="primary"
            >
              查询
            </Button>
          </Space>
        }
      >
        <Form
          form={settleQueryForm}
          layout="vertical"
          name="settleQueryForm"
          initialValues={{
            settleTime: settleNo ? [] : [moment().startOf('month'), moment()],
          }}
        >
          {['pigCarrier', 'feedCarrier', 'feedCustomer', 'pigCustomer'].includes(type) ? (
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item name="dept" label="大区">
                  <Select
                    style={{ width: '100%' }}
                    placeholder="请选择"
                    allowClear
                    options={deptList}
                    fieldNames={{ label: 'deptName', value: 'deptId' }}
                    mode="multiple"
                    showSearch={true}
                    maxTagCount={4}
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                      (option?.deptName ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    onChange={(value, option) =>
                      handleQueryString({
                        title: '大区',
                        inputType: 'select',
                        label: 'deptName',
                        data: option,
                      })
                    }
                  />
                </Form.Item>
              </Col>
            </Row>
          ) : (
            ''
          )}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="settleMonth" label="账期">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  picker="month"
                  format="YYYY-MM"
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '账期',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="orderNo" label="订单号">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '订单号',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="costCenter" label="成本中心">
                <Select
                  style={{ width: '100%' }}
                  placeholder="支持模糊查询选择"
                  showSearch
                  labelInValue
                  allowClear
                  defaultActiveFirstOption={false}
                  showArrow={false}
                  mode="multiple"
                  maxTagCount={10}
                  filterOption={(input, option) =>
                    (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onSearch={(value) => handleSearch(value, {})}
                  notFoundContent={fetching ? <Spin size="small" /> : null}
                  fieldNames={{ label: 'costCenter', value: 'costCenterCode' }}
                  optionLabelProp="costCenter"
                  options={options}
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '成本中心',
                      inputType: 'select',
                      label: 'costCenter',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="settleNo" label="结算单号">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '结算单号',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>
            {['pigCarrier', 'feedCarrier', 'pigCustomer', 'feedCustomer'].includes(type) ? (
              <Col span={12}>
                <Form.Item name="debitCreditInvoiceCode" label="借贷项发票编码">
                  <Input
                    style={{ width: '100%' }}
                    placeholder="请输入"
                    allowClear
                    onChange={(e) =>
                      handleQueryString({
                        title: '借贷项发票编码',
                        inputType: 'input',
                        label: '',
                        data: e?.target?.value,
                      })
                    }
                  />
                </Form.Item>
              </Col>
            ) : (
              ''
            )}

            <Col span={12}>
              <Form.Item name="loadingFarm" label="装货场">
                {/* <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '装货场',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                /> */}
                <Cascader
                  style={{ width: '100%' }}
                  options={allLevelLoadingFactory}
                  onChange={(value, option) => {
                    handleQueryString({
                      title: '装货场',
                      inputType: 'select',
                      label: 'desc',
                      data: option?.slice(-1),
                    });
                    setLoadingFarm(option);
                  }}
                  placeholder="选择或模糊搜索"
                  showSearch
                  changeOnSelect
                  multiple={false}
                  maxTagCount={1}
                  showCheckedStrategy="SHOW_CHILD"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unloadingFarm" label="卸货场">
                {/* <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '卸货场',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                /> */}
                <Cascader
                  style={{ width: '100%' }}
                  options={allLevelLoadingFactory}
                  onChange={(value, option) => {
                    handleQueryString({
                      title: '卸货场',
                      inputType: 'select',
                      label: 'desc',
                      data: option?.slice(-1),
                    });
                    setUnloadingFarm(option);
                  }}
                  placeholder="选择或模糊搜索"
                  showSearch
                  changeOnSelect
                  multiple={false}
                  maxTagCount={1}
                  showCheckedStrategy="SHOW_CHILD"
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="plateNumber" label="车牌号">
                <Select
                  style={{ width: '100%' }}
                  placeholder="请选择"
                  allowClear
                  options={carCodeList}
                  fieldNames={{ label: 'plateNumber', value: 'plateNumber' }}
                  mode="multiple"
                  showSearch={true}
                  maxTagCount={1}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.plateNumber ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '车牌号',
                      inputType: 'select',
                      label: 'plateNumber',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="freightAttributionIdList" label="运费归属">
                <Select
                  style={{ width: '100%' }}
                  placeholder="请选择"
                  allowClear
                  options={allCarrier}
                  fieldNames={{ label: 'depName', value: 'depId' }}
                  mode="multiple"
                  showSearch={true}
                  maxTagCount={1}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.depName ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '运费归属',
                      inputType: 'select',
                      label: 'depName',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="loadingTime" label="装货时间">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '装货时间',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="settleTime" label="结算时间">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '结算时间',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="stateDesc" label="选择节点">
                <Select
                  style={{ width: '100%' }}
                  placeholder="请选择"
                  options={stateDescList}
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  mode="multiple"
                  showSearch={true}
                  maxTagCount={1}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.dictLabel ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '选择节点',
                      inputType: 'select',
                      label: 'dictLabel',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="stateOperateTime" label="节点操作时间">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '节点操作时间',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
                />
              </Form.Item>
            </Col>

            {['pigCarrier', 'feedCarrier', 'pigCustomer', 'feedCustomer'].includes(type) ? (
              <Col span={12}>
                <Form.Item name="carParentPropertyCodeList" label="车辆属性">
                  <Select
                    style={{ width: '100%' }}
                    placeholder="请选择"
                    options={carAttributeList}
                    allowClear
                    fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                    mode="multiple"
                    showSearch={true}
                    maxTagCount={1}
                    optionFilterProp="children"
                    filterOption={(input, option) =>
                      (option?.dictLabel ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    onChange={(value, option) =>
                      handleQueryString({
                        title: '车辆属性',
                        inputType: 'select',
                        label: 'dictLabel',
                        data: option,
                      })
                    }
                  />
                </Form.Item>
              </Col>
            ) : (
              ''
            )}

            <Col span={12}>
              <Form.Item name="carChildPropertyCodeList" label="车辆用途">
                <Select
                  style={{ width: '100%' }}
                  placeholder="请选择"
                  options={carSubAttributeList}
                  allowClear
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  mode="multiple"
                  showSearch={true}
                  maxTagCount={1}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.dictLabel ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '车辆用途',
                      inputType: 'select',
                      label: 'dictLabel',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="bizTypeCodeList" label="业务类型">
                <Select
                  style={{ width: '100%' }}
                  placeholder="请选择"
                  options={orderTypeList}
                  allowClear
                  fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
                  mode="multiple"
                  showSearch={true}
                  maxTagCount={1}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.dictLabel ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '业务类型',
                      inputType: 'select',
                      label: 'dictLabel',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="manageCompanyCodeList" label="管理公司">
                <Select
                  style={{ width: '100%' }}
                  allowClear
                  placeholder="请选择"
                  options={companyList}
                  fieldNames={{ label: 'company', value: 'companyId' }}
                  mode="multiple"
                  showSearch={true}
                  maxTagCount={1}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.company ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '管理公司',
                      inputType: 'select',
                      label: 'company',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="transportCreateTime" label="运输单时间">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '运输单时间',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
                />
              </Form.Item>
            </Col>
            {['feedCarrier', 'feedCustomer', 'regionFeedCarrier'].includes(type) ? (
              <Col span={12}>
                <Form.Item name="specialAmountFlag" label="是否特殊结算">
                  <Select
                    style={{ width: '100%' }}
                    onChange={(value, option) =>
                      handleQueryString({
                        title: '是否特殊结算',
                        inputType: 'select',
                        label: 'label',
                        data: [option],
                      })
                    }
                    options={[
                      {
                        value: '1',
                        label: '是',
                      },
                      {
                        value: '0',
                        label: '否',
                      },
                    ]}
                  />
                </Form.Item>
              </Col>
            ) : (
              ''
            )}
          </Row>
        </Form>
      </Drawer>
    </>
  );
};

// type:{
//   pigCarrier,
//   feedCarrier
//   pigCustomer,
//   feedCustomer,
//   regionPigCarrier,
//   regionFeedCarrier,
//   regionPigCustomer,
//   regionfeedCustomer,
// }
