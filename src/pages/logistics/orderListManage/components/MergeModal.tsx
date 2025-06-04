import {
  Button,
  Checkbox,
  Col,
  Form,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
  Space,
  Switch,
  DatePicker,
  Cascader,
} from 'antd';
import { history } from 'umi';
import React, { useEffect, useRef, useState } from 'react';
import styles from './MergeModal.less';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import type { ActionType, ProColumns, ProFormInstance } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import locale from 'antd/es/date-picker/locale/zh_CN';

import MergeCarTable from './MergeCarTable';
import {
  getMergePreOrder,
  mergeOrder,
  getMergePreOrderNew,
  mergeOrderPig,
} from '@/services/Logistics';
import { cloneDeep, flattenDeep } from 'lodash';
import { hasRole, randomString } from '@/utils/utils';
import moment from 'moment';
interface ModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (v: boolean) => void;
}
let loadingTime: string;
const MergeModal: React.FC<ModalProps> = (prop: any) => {
  const tableRef = useRef<ActionType>();

  const {
    isModalOpen,
    setIsModalOpen,
    allLevelLoadingFactory,
    realLevelLoadingFactory,
    orderType,
  } = prop;
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [checkedList, setCheckedList] = useState<CheckboxValueType[]>([1]);
  const [indeterminate, setIndeterminate] = useState(true);
  const [checkAll, setCheckAll] = useState(false);
  const [dataSource, setDatasource] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]); // 已选择的rowKeys
  const [selectedRows, setSelectedRows] = useState([]); // 已选择的rows
  const [carInfo, setCarInfo] = useState([]);
  const [adjustOpen, setAdjustOpen] = useState(false); // 调整弹窗
  const [goodsTypeOptions, setGoodsTypeOptions] = useState([]); // 货物类型下拉
  const [currentRow, setCurrentRow] = useState({}); // 调整当前行数据
  const [switchFlag, setSwitchFlag] = useState(true); // 过滤开关
  const [loading, setLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [goodsTotalWeight, setGoodsTotalWeight] = useState(0); // 货物总重
  const [grossWeight, setGrossWeight] = useState(0); // 车辆载重
  const [grossWeightTip, setGrossWeightTip] = useState(false); // 超载提示
  const [farmParams, setFarmParams] = useState<any>({
    loadingFarmIdList: [],
    unloadingFarmIdList: [],
  });

  // 刷新列表
  const refreshData = () => {
    const formParams = { ...formRef?.current?.getFieldsValue() };
    submit(formParams);
  };
  const toOrderDetail = ({ orderNo }: any) => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/order/dispatch',
      query: { orderNo, from: 'orderList' },
    });
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { goods_type_feed = [], goods_type_pig = [] } = allDicts;
    setGoodsTypeOptions(orderType === 'feed' ? goods_type_feed : goods_type_pig);
  };
  // 复选框值
  const plainOptions = [1, 2, 3];
  // 预订单过滤复选框回调
  const onChange = (list: CheckboxValueType[]) => {
    setCheckedList(list);
    setIndeterminate(!!list.length && list.length < plainOptions.length);
    setCheckAll(list.length === plainOptions.length);
  };

  const onCheckAllChange = (e: CheckboxChangeEvent) => {
    setCheckedList(e.target.checked ? plainOptions : []);
    setIndeterminate(false);
    setCheckAll(e.target.checked);
  };
  const onSwitchChange = (checked: boolean) => {
    setSwitchFlag(checked);
  };
  const loadingTimeChange = (date, dateString) => {
    loadingTime = dateString;
  };
  // 合单提交操作
  const handleOk = (redirect: boolean) => {
    const new_selectedRows = selectedRows.sort((a: any, b: any) => a.sort - b.sort);
    if (!new_selectedRows?.length) {
      message.error('请勾选至少一条数据');
      return;
    }
    console.log('new_selectedRows......');
    console.log(JSON.stringify(new_selectedRows))
    console.log('new_selectedRows......');
    // const loadingFarmArr = new_selectedRows.map((item: any) => item.loadingFarm);
    // const unloadingFarmArr = new_selectedRows.map((item: any) => item.unloadingFarm);
    // const loadingFarmSameFlag = loadingFarmArr.every((item: any) => item === loadingFarmArr[0]);
    // const unloadingFarmSameFlag = unloadingFarmArr.every((item: any) => item === unloadingFarmArr[0]);
    // if (orderType === 'feed' && (!loadingFarmSameFlag || !unloadingFarmSameFlag)) {
    //   message.error('不同装卸货场单据不可进行合单，请重新操作。');
    //   return;
    // }

    if (!carInfo?.length || !carInfo?.[0]?.carNo) {
      message.error('请选择调度车辆');
      return;
    }
    loadingTime = new_selectedRows[0].unloadingDate + ' 06:00:00';
    Modal.confirm({
      icon: null,
      width: 400,
      centered: true,
      maskClosable: true,
      content: (
        <Space>
          <span>装货时间：</span>
          <DatePicker
            showTime
            placeholder="请选择日期"
            defaultValue={moment(loadingTime)}
            locale={locale}
            onChange={loadingTimeChange}
          />
        </Space>
      ),
      onOk: (close) => {
        if (!loadingTime) {
          message.error('请选择装货时间');
          return;
        }
        close();
        setConfirmLoading(true);
        const params = {
          orderVehicle: carInfo,
          preOrderVOList: new_selectedRows,
          loadingTime,
        };
        const mergeUrl = orderType === 'feed' ? mergeOrder : mergeOrderPig;
        mergeUrl(params)
          .then((res: any) => {
            if (res.code == 200) {
              message.success(`合单成功，订单编号：${res.data}`);
              if (redirect) {
                setIsModalOpen(false);
                toOrderDetail({ orderNo: res.data });
              } else {
                refreshData();
              }
            } else {
              message.error(res.msg);
            }
          })
          .finally(() => {
            setConfirmLoading(false);
          });
      },
    });
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  // 勾选表格数据后回调
  const handleRowSelect = (newSelectedRowKeys: React.Key[], newSelectedRows: any) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(newSelectedRows);
  };
  // 表格选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: handleRowSelect,
    fixed: true,
    getCheckboxProps: (record: any) => ({
      disabled: record.mergeStatus === 1,
      name: record.id,
    }),
  };
  // 查询待合并预订单列表
  const getList = (params: any) => {
    setLoading(true);
    /**
     * 类型 1.饲料  2.猪只
     */
    //  @ApiModelProperty("类型 1.饲料  2.猪只")
    //  private String type;
    getMergePreOrderNew({
      ...params,
      type: orderType === 'feed' ? 1 : 2,
    })
      .then((res: any) => {
        if (res.code == 200) {
          res.data?.forEach((it: any, idx: any) => {
            it.sort = idx + 1;
            it.randomId = randomString(32);
          });
          setDatasource(res.data || []);
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => setLoading(false));
  };
  // 重置查询
  const reset = () => {
    tableRef?.current?.reset();
    setSelectedRowKeys([]);
    setSelectedRows([]);
    setFarmParams({
      loadingFarmIdList: [],
      unloadingFarmIdList: [],
    });
    getList({
      startDate: moment().format('YYYY-MM-DD'),
      endDate: moment().add(2, 'days').format('YYYY-MM-DD'),
      loadingFarmIdList: [],
      unloadingFarmIdList: [],
      mergeStatus: switchFlag ? 1 : null,
      // searchTypeList: checkedList?.length ? checkedList : null,
    });
  };
  const handleAdjustCancel = () => {
    setAdjustOpen(false);
  };
  // 待合并预订单查询
  const submit = (params: any) => {
    setSelectedRowKeys([]);
    setSelectedRows([]);
    const { dateRange, searchValue, goodsTypeList } = params;
    getList({
      ...farmParams,
      goodsTypeList,
      startDate: dateRange?.[0],
      endDate: dateRange?.[1],
      searchValue,
      mergeStatus: switchFlag ? 1 : null,
      // searchTypeList: checkedList?.length ? checkedList : null,
    });
  };
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
    setGrossWeight(car?.[0]?.grossWeight || 0);
  };
  // 监听合并弹窗出现，调用接口
  useEffect(() => {
    if (isModalOpen) {
      setSelectedRowKeys([]);
      setSelectedRows([]);
      getListByDict();
      getList({
        mergeStatus: 1,
        startDate: moment().format('YYYY-MM-DD'),
        endDate: moment().add(2, 'days').format('YYYY-MM-DD'),
      });
    }
  }, [isModalOpen]);
  // 监听选中数据与车辆信息发生变化，发出超载提示
  useEffect(() => {
    if (carInfo?.[0]?.grossWeight && selectedRows?.length) {
      const totalWeight = selectedRows.reduce((a, b) => a + Number(b.goodsAvgWeight || 0), 0);
      const carGrossWeight = carInfo?.[0]?.grossWeight || 0;
      setGoodsTotalWeight(totalWeight);
      setGrossWeightTip(totalWeight > carGrossWeight);
    } else {
      setGrossWeightTip(false);
    }
  }, [selectedRows, carInfo]);
  // 调整确认
  const onFinish = (values: any) => {
    const copyDataSource = cloneDeep(dataSource);
    const newList: any = copyDataSource.filter((val: any) => val.randomId !== currentRow.randomId);
    newList.splice(values.sort - 1, 0, { ...currentRow, ...values });
    setDatasource(newList);
    const selected = newList.filter((val: any) => selectedRowKeys.includes(val.randomId));
    setSelectedRows(selected);
    setAdjustOpen(false);
  };
  // 调整按钮
  const adjust = (row: any) => {
    setCurrentRow(row);
    setAdjustOpen(true);
  };
  const changeLoadingFarm = (option: any, name: string) => {
    let arr = [];
    for (let i = 0; i < option.length; i++) {
      arr.push(option[i][option[i].length - 1]);
    }

    const value = arr.map((it) => it.value);
    setFarmParams({
      ...farmParams,
      [name]: value,
    });
  };
  // 格式化数据成valueEnum格式
  const formatDept = (deptLists: [][]) => {
    const result = {};
    deptLists.forEach((item: any) => {
      result[item.dictValue] = item.dictLabel;
    });
    return result;
  };
  // goodsTypeOptions
  const columns: ProColumns[] = [
    {
      title: '卸货时间',
      key: 'dateRange',
      valueType: 'dateRange',
      hideInTable: true,
      initialValue: [moment().format('YYYY-MM-DD'), moment().add(2, 'days').format('YYYY-MM-DD')],
      fieldProps: {
        placeholder: ['卸货开始日期', '卸货结束日期'],
      },
    },
    {
      title: '货物类型',
      ellipsis: true,
      hideInTable: true,
      key: 'goodsTypeList',
      valueType: 'select',
      valueEnum: formatDept(goodsTypeOptions),
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 2,
      },
    },
    {
      title: '装货场',
      key: 'loadingFarmIdList',
      dataIndex: 'loadingFarmIdList',
      hideInTable: true,
      renderFormItem: () => {
        return (
          <Cascader
            options={allLevelLoadingFactory}
            onChange={(value, option) => changeLoadingFarm(option, 'loadingFarmIdList')}
            placeholder="选择或模糊搜索"
            showSearch
            changeOnSelect
            multiple
            maxTagCount="responsive"
            showCheckedStrategy="SHOW_CHILD"
          />
        );
      },
    },
    {
      title: '卸货场',
      key: 'unloadingFarmIdList',
      dataIndex: 'unloadingFarmIdList',
      hideInTable: true,
      renderFormItem: () => {
        return (
          <Cascader
            options={hasRole('zcnq') ? realLevelLoadingFactory : allLevelLoadingFactory}
            onChange={(value, option) => changeLoadingFarm(option, 'unloadingFarmIdList')}
            placeholder="选择或模糊搜索"
            showSearch
            changeOnSelect
            multiple
            maxTagCount="responsive"
            showCheckedStrategy="SHOW_CHILD"
          />
        );
      },
    },

    // {
    //   title: '',
    //   key: 'searchValue',
    //   hideInTable: true,
    //   fieldProps: {
    //     style: { width: 260 },
    //     placeholder: '请输入关键字搜索预订单',
    //     onFocus: () => {
    //       if (!checkedList?.length) {
    //         message.warning('请勾选上方复选框，至少选择一个维度再搜索，否则搜索无效');
    //       }
    //     },
    //   },
    // },
    {
      title: (
        <span>
          {selectedRowKeys.length}/{dataSource.length}条
        </span>
      ),
      dataIndex: 'index',
      width: 80,
      search: false,
      render: (text, record, index) => {
        return <span>{index + 1}</span>;
      },
    },
    // {
    //   title: '装货日期',
    //   dataIndex: 'loadingDate',
    //   width: 160,
    //   search: false,
    //   ellipsis: true,
    // },
    {
      title: '卸货日期',
      dataIndex: 'unloadingDate',
      width: 100,
      search: false,
      render: (text: any, { unloadingDate }: any) => {
        return <span>{unloadingDate ? moment(unloadingDate).format('YYYY-MM-DD') : text}</span>;
      },
    },
    {
      title: '货物信息',
      dataIndex: 'goodsInfo',
      width: 140,
      search: false,
      render: (text, record) => {
        return <span>{`${record.goodsType}（${record.goodsAvgWeight}KG）`}</span>;
      },
    },
    {
      title: '装货场',
      dataIndex: 'loadingFarm',
      width: 140,
      search: false,
      ellipsis: true,
    },
    {
      title: '卸货场',
      dataIndex: 'unloadingFarm',
      width: 140,
      search: false,
      ellipsis: true,
    },
    {
      title: '操作',
      dataIndex: 'action',
      width: 60,
      search: false,
      fixed: 'right',
      align: 'left',
      render: (text, record) => {
        return (
          <Button
            type="link"
            size="small"
            disabled={record.mergeStatus == 1}
            onClick={() => {
              adjust(record);
            }}
          >
            调整
          </Button>
        );
      },
    },
  ];
  return (
    <>
      <Modal
        title="调整信息"
        zIndex={1001}
        onCancel={handleAdjustCancel}
        visible={adjustOpen}
        destroyOnClose={true}
        footer={null}
      >
        <Form name="basic" initialValues={{ ...currentRow }} onFinish={onFinish} autoComplete="off">
          <Form.Item
            label="设置排序"
            name="sort"
            rules={[{ required: true, message: '请输入排序' }]}
          >
            <InputNumber placeholder="请输入数字，从小到大排" min={1} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="货物类型"
            name="goodsType"
            rules={[{ required: true, message: '请选择货物类型' }]}
          >
            <Select
              style={{ width: '100%' }}
              placeholder="请选择货物类型"
              options={goodsTypeOptions}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            />
          </Form.Item>

          <Form.Item
            name="goodsAvgWeight"
            label="货物重量"
            rules={[{ required: true, message: '请输入货物重量' }]}
          >
            <InputNumber placeholder="请输入重量" precision={2} style={{ width: '100%' }} min={0} />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
            <Space>
              <Button onClick={handleAdjustCancel}>取消</Button>
              <Button type="primary" htmlType="submit">
                确认
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        className={styles.mergeModal}
        title={(orderType === 'feed' ? "饲料" : "猪只") + "-合单操作"}
        visible={isModalOpen}
        destroyOnClose={true}
        width="80%"
        footer={
          <Space size="large">
            <Button onClick={handleCancel}>取 消</Button>
            <Button
              type="primary"
              loading={confirmLoading}
              onClick={() => {
                handleOk(false);
              }}
            >
              确 认
            </Button>
            <Button
              type="primary"
              loading={confirmLoading}
              onClick={() => {
                handleOk(true);
              }}
            >
              确认并调度
            </Button>
          </Space>
        }
        // onOk={handleOk}
        onCancel={handleCancel}
      >
        {/* <div className={styles.mb20}>
          <div className={styles.mb14}>预订单过滤：</div>
          <Row>
            <Col span={6}>
              <Checkbox
                indeterminate={indeterminate}
                onChange={onCheckAllChange}
                checked={checkAll}
              >
                全选
              </Checkbox>
            </Col>
            <Col span={18}>
              <Checkbox.Group style={{ width: '100%' }} value={checkedList} onChange={onChange}>
                <Row>
                  <Col span={8}>
                    <Checkbox value={1} name="1">
                      按照装货场
                    </Checkbox>
                  </Col>
                  <Col span={8}>
                    <Checkbox value={2} name="2">
                      按照卸货场
                    </Checkbox>
                  </Col>
                  <Col span={8}>
                    <Checkbox value={3} name="3">
                      按照货物类型
                    </Checkbox>
                  </Col>
                </Row>
              </Checkbox.Group>
            </Col>
          </Row>
        </div> */}
        <div>
          <Space>
            已选择预订单：
            <Switch checked={switchFlag} onChange={onSwitchChange} />
            <span className={styles.tip}>*开启过滤已处理预订单，则搜索时不展示</span>
          </Space>
          <ProTable
            columns={columns}
            formRef={formRef}
            actionRef={tableRef}
            rowKey="randomId"
            search={{
              defaultCollapsed: false,
              span: 8,
            }}
            style={{
              border: '1px solid #eee',
              borderRadius: 4,
              overflow: 'hidden',
              margin: '4px 0',
            }}
            scroll={{ y: 300 }}
            loading={loading}
            pagination={false}
            rowSelection={rowSelection}
            dataSource={dataSource}
            tableAlertRender={false}
            options={false}
            onReset={reset}
            onSubmit={submit}
          />
        </div>
        <div>
          <div className={styles.mb14}>调度车辆选择：</div>
          {/* 车辆编辑 */}
          <MergeCarTable onChange={onCarChange} />
          {grossWeightTip ? (
            <div className={styles.tip}>
              *当前合单的货物总重（{goodsTotalWeight}KG）,当前选择的车辆载重（{grossWeight}
              KG）不够，请知悉！
            </div>
          ) : null}
          {/* <div className={styles.flexWrap}>
            <div className={styles.costBox}>
              <span>*成本中心：</span>
              <Select
                style={{ flex: 1 }}
                placeholder="支持模糊查询选择"
                showSearch
                allowClear
                labelInValue
                value={
                  costInfo.costCenterCode
                    ? {
                        value: costInfo.costCenterCode,
                        label: costInfo.costCenterCode + ' ' + costInfo.costCenter,
                      }
                    : null
                }
                defaultActiveFirstOption={false}
                showArrow={false}
                filterOption={(input, option) =>
                  (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
                }
                status={!costInfo.costCenterCode ? 'error' : ''}
                onSearch={(query) => handleSearch(query)}
                onChange={handleChange}
                notFoundContent={fetching ? <Spin size="small" /> : null}
                fieldNames={{ label: 'labelInValue', value: 'costCenterCode' }}
                options={options}
              />
            </div>
            <div>
              <span>*运费归属：</span>
              <Select
                showSearch
                style={{ width: 180 }}
                placeholder="支持模糊查询选择"
                value={belongRegionInfo.deptNo}
                allowClear
                options={allRegions}
                fieldNames={{ label: 'deptName', value: 'deptId' }}
                onChange={(value, option) => changeBelongRegionId(option)}
                filterOption={(input, option: any) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                className={styles.inputItem}
                status={!belongRegionInfo.deptNo ? 'error' : ''}
              />
            </div>
          </div> */}
        </div>
      </Modal>
    </>
  );
};

export default MergeModal;
