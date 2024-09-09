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
  Radio,
} from 'antd';
import { filter, isElement, isEmpty, uniq, without } from 'lodash';
import moment from 'moment';
import React, { useEffect, useState } from 'react';

let queryTimeout: ReturnType<typeof setTimeout> | null;
let currentQueryValue: string;
const queryParamsMap = [
  {
    label: '成本中心',
    name: 'costCenter',
    value: '',
  },
  {
    label: '账期',
    name: 'settleMonth',
    value: [],
  },
  {
    label: '付款申请单',
    name: 'paymentNo',
    value: '',
  },

  {
    label: '运费归属',
    name: 'paymentUnit',
    value: '',
  },
  {
    label: '承运商',
    name: 'carrierName',
    value: '',
  },
  {
    label: '创建人',
    name: 'createPerson',
    value: '',
  },
  {
    label: '创建时间',
    name: 'createTime',
    value: [],
  },
  {
    label: '数据状态',
    name: 'dataStatus',
    value: 0,
  },
  {
    label: '审批状态',
    name: 'auditStatus',
    value: '',
  },
];
// 数据状态
const dataStatusList = [
  {
    value: '0',
    label: '全部',
  },
  {
    value: '1',
    label: '待提交',
  },
  {
    value: '2',
    label: '已提交',
  },
  {
    value: '3',
    label: '异常',
  },
];

export const QueryDrawer = ({ open, setOpen, handleReset, queryDrawerForm, refreshData }: any) => {
  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [oldQueryString, setOldQueryString] = useState('');
  const [queryString, setQueryString] = useState('');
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
      str += `${title}：${data.label}，`;
    } else if (inputType == 'radio' && !isEmpty(data)) {
      const currentData = dataStatusList.find((d) => d.value == data);
      str += `${title}：${currentData?.label}，`;
    }
    setOldQueryString(str?.slice(0, str.length - 1));
  };
  const init = () => {
    const str = `创建时间：${moment().startOf('month').format('YYYY-MM-DD')}～${moment().format(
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
    queryDrawerForm?.setFieldsValue({ [paramsName]: paramsValue });
    refreshData();
  };
  useEffect(() => {
    init();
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
                refreshData();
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
          form={queryDrawerForm}
          layout="vertical"
          name="queryDrawerForm"
          initialValues={{
            dataStatus: '0',
            createTime: [moment().startOf('month'), moment()],
          }}
        >
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="costCenter" label="成本中心">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '成本中心',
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
              <Form.Item name="paymentNo" label="付款申请单">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '付款申请单',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="paymentUnit" label="运费归属">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '运费归属',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="carrierSapCode" label="承运商">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '承运商',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="createPerson" label="创建人">
                <Input
                  style={{ width: '100%' }}
                  placeholder="请输入"
                  allowClear
                  onChange={(e) =>
                    handleQueryString({
                      title: '创建人',
                      inputType: 'input',
                      label: '',
                      data: e?.target?.value,
                    })
                  }
                />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="createTime" label="创建时间">
                <DatePicker.RangePicker
                  style={{ width: '100%' }}
                  ranges={{ ...DATE_RANGE }}
                  onChange={(data, dataString) =>
                    handleQueryString({
                      title: '创建时间',
                      inputType: 'date',
                      label: '',
                      data: dataString,
                    })
                  }
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="dataStatus" label="数据状态">
                <Radio.Group
                  onChange={(e) =>
                    handleQueryString({
                      title: '数据状态',
                      inputType: 'radio',
                      label: 'text',
                      data: e.target.value,
                    })
                  }
                >
                  {dataStatusList.map((it) => {
                    return <Radio value={it.value}>{it.label}</Radio>;
                  })}
                </Radio.Group>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="auditStatus" label="审批状态">
                <Select
                  style={{ width: '100%' }}
                  placeholder="请选择"
                  options={[
                    {
                      value: '0',
                      label: '已提交待审批',
                    },
                    {
                      value: '1',
                      label: '审批中',
                    },
                    {
                      value: '2',
                      label: '已完成',
                    },
                  ]}
                  onChange={(value, option) =>
                    handleQueryString({
                      title: '审批状态',
                      inputType: 'select',
                      label: 'label',
                      data: option,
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
