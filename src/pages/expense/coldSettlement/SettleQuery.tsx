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
    label: '工厂',
    name: 'dept',
    value: [],
  },
  {
    label: '区域',
    name: 'settleMonth',
    value: [],
  },
  {
    label: '城市',
    name: 'orderNo',
    value: [],
  },
  {
    label: '客户',
    name: 'costCenter',
    value: '',
  },
  {
    label: '销售',
    name: 'settleNo',
    value: '',
  },
  {
    label: '承运商',
    name: 'debitCreditInvoiceCode',
    value: [],
  },
  {
    label: '运单日期',
    name: 'loadingFarm',
    value: [],
  },
  {
    label: '到货时间',
    name: 'unloadingFarm',
    value: [],
  },
  {
    label: '车牌号',
    name: 'plateNumber',
    value: [],
  },
  {
    label: '司机',
    name: 'freightAttributionIdList',
    value: '',
  },
  {
    label: '路线',
    name: 'loadingTime',
    value: '',
  },
  {
    label: '收货地址',
    name: 'settleTime',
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
  setUnloadingFarm,
  setLoadingFarm,
  refreshData,
}: any) => {
  const [deptList, setDeptList] = useState([]); //组织&部门列表

  const [oldQueryString, setOldQueryString] = useState('');
  const [queryString, setQueryString] = useState('');
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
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
    const str = `运单日期：${moment().startOf('month').format('YYYY-MM-DD')}～${moment().format(
      'YYYY-MM-DD',
    )}`;

    setOldQueryString(str);
    setQueryString(str);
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
            settleTime: [moment().startOf('month'), moment()],
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="dept" label="工厂">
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
                      title: '工厂',
                      inputType: 'select',
                      label: 'deptName',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="settleMonth" label="区域">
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
                      title: '区域',
                      inputType: 'select',
                      label: 'deptName',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="orderNo" label="城市">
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
                      title: '城市',
                      inputType: 'select',
                      label: 'deptName',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="costCenter" label="客户">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '客户',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="settleNo" label="销售">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '销售',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="debitCreditInvoiceCode" label="承运商">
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
                      title: '承运商',
                      inputType: 'select',
                      label: 'deptName',
                      data: option,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="loadingFarm" label="运单日期">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '运单日期',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unloadingFarm" label="到货时间">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '到货时间',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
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
              <Form.Item name="freightAttributionIdList" label="司机">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '司机',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="loadingTime" label="路线">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '路线',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="shdz" label="收货地址">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '收货地址',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>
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
