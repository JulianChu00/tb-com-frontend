import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Space, Form, Popconfirm, Modal, Tooltip, Transfer } from 'antd';
import moment from 'moment';
import _ from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';
import styles from './index.less';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import type { ProColumns, ProFormInstance } from '@ant-design/pro-components';
import { exportData, getFormatDate, openNewRoute } from '@/utils/utils';
import { SETTLE_EXPORT_FOOD_INDEX, foodSettleDisplayColumns } from '@/utils/common';
import { getOwnRoleRegionList } from '@/services/Common';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import { differenceBy, differenceWith, filter } from 'lodash';
import { ExclamationCircleOutlined, SettingOutlined } from '@ant-design/icons';
import { queryMesDeliveryOrder, syncMesDataMultiThread } from '@/services/ColdLogistics';
const { confirm } = Modal;
const formatData = (data: string | any[]) => {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].deptId] = data[i].deptName;
  }
  return obj;
};

export default function SettleIndex(props: any) {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [deptList, setDeptList] = useState([]); //大区列表
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [updateLoading, setUpdateLoading] = useState(false); //更新运单loading

  useEffect(() => {
    getDisplayCol();
    getUserRegionList();
  }, []);
  const hideColumns = (key: any) => {
    return !displayColumns.some((val) => val.key === key);
  };
  const getDisplayCol = () => {
    listByTableName({ tableName: 'settle_food' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(foodSettleDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : foodSettleDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(foodSettleDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };

  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = foodSettleDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'settle_food',
      columnList: new_displayColumns,
    };
    dynamicTableSave(params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg);
        return;
      }
      message.success(res.msg);
    });
  };
  const columns: ProColumns[] = [
    {
      title: '序号',
      width: 25,
      ellipsis: true,
      dataIndex: 'index',
      key: 'index',
      search: false,
      render: (text: any, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '日期',
      dataIndex: 'orderTime',
      key: 'orderTime',
      width: 60,
      valueType: 'dateRange',
      hideInTable: hideColumns('orderTime'),

      initialValue: [moment().subtract(6, 'days'), moment()],
      render: (text: any, record: any) => {
        const { orderTime } = record;
        // moment获取近七天

        return <span>{orderTime ? moment(orderTime).format('YYYY-MM-DD') : '-'}</span>;
      },
    },
    {
      title: '工厂',
      width: 120,
      ellipsis: true,
      dataIndex: 'deptNoList',
      key: 'deptNoList',
      hideInTable: hideColumns('deptNoList'),
      valueType: 'select',
      valueEnum: formatData(deptList),
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.deptName ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      render: (text: any, record: any) => {
        const { deptName } = record;
        return <span>{deptName}</span>;
      },
    },
    {
      title: '运单总数',
      width: 80,
      ellipsis: true,
      dataIndex: 'transportNum',
      key: 'transportNum',
      hideInTable: hideColumns('transportNum'),
      search: false,
    },
    {
      title: '司机运输已完成',
      width: 80,
      ellipsis: true,
      dataIndex: 'transportFinishNum',
      key: 'transportFinishNum',
      hideInTable: hideColumns('transportFinishNum'),
      search: false,
    },
    {
      title: '司机提交里程数',
      width: 80,
      ellipsis: true,
      dataIndex: 'submitNum',
      key: 'submitNum',
      hideInTable: hideColumns('submitNum'),
      search: false,
    },
    {
      title: '调度已确认数',
      width: 70,
      ellipsis: true,
      dataIndex: 'confirmedNum',
      key: 'confirmedNum',
      hideInTable: hideColumns('confirmedNum'),
      search: false,
    },
    {
      title: '结算完成率',
      width: 50,
      ellipsis: true,
      dataIndex: 'settleRate',
      key: 'settleRate',
      hideInTable: hideColumns('settleRate'),
      search: false,
      render: (text: any, record: any) => {
        const { settleRate } = record;
        // settleRate用%分割
        const [num, unit] = settleRate.split('%');

        return <span style={{ color: num < 100 ? 'red' : '#000' }}>{settleRate}</span>;
      },
    },
    {
      title: '承运商已确认',
      width: 60,
      ellipsis: true,
      dataIndex: 'cysyqr',
      key: 'cysyqr',
      hideInTable: hideColumns('cysyqr'),
      search: false,
    },
    {
      title: '物流内勤已确认',
      width: 70,
      ellipsis: true,
      dataIndex: 'wlnqyqr',
      hideInTable: hideColumns('wlnqyqr'),
      key: 'wlnqyqr',
      search: false,
    },
    {
      title: '操作',
      width: 50,
      ellipsis: true,
      dataIndex: 'action',
      hideInTable: hideColumns('action'),
      key: 'action',
      search: false,
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Button
            type="link"
            onClick={() => {
              handleGoToDetail(record);
            }}
          >
            详情
          </Button>
        );
      },
    },
  ];
  const handleGoToDetail = ({ deptNo, orderTime }) => {
    openNewRoute(
      `/#/settleDetail?deptNo=${deptNo}&orderTime=${moment(orderTime).format('YYYY-MM-DD')}`,
    );
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const getQueryParams = () => {
    const formParams = formRef?.current?.getFieldsValue() || {};

    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    const { orderTime, deptNoList } = formParams;
    const newParams = {
      pageNum: 1,
      pageSize: 99999999,
      deptNoList,
      orderTimeStart: Array.isArray(orderTime) ? moment(orderTime[0]).format('YYYY-MM-DD') : '',
      orderTimeEnd: Array.isArray(orderTime) ? moment(orderTime[1]).format('YYYY-MM-DD') : '',
    };
    return newParams;
  };
  // 导出
  const downLoadData = () => {
    const targetItem = foodSettleDisplayColumns.filter((val: any) => targetKeys.includes(val.key));
    const new_list = differenceWith(
      SETTLE_EXPORT_FOOD_INDEX,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const queryParams = getQueryParams();

    queryParams.columnList = new_list;
    setExportLoading(true);
    let params = queryParams;

    exportData(
      '/logistics/mesDeliveryOrder/export',
      { ...params },
      setExportLoading,
      '食品结算单导出',
      'post',
    );
  };
  const handleUpdate = () => {
    const queryParams = getQueryParams();
    const { orderTimeStart, orderTimeEnd } = queryParams;
    if (!orderTimeStart) {
      message.warn('请选择日期时间段');
      return;
    }
    // orderTimeStart, orderTimeEnd不能超过一个月
    if (moment(orderTimeEnd).diff(moment(orderTimeStart), 'days') > 30) {
      message.warn('日期选择不能超过一个月');
      return;
    }
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: '确定更新数据吗？',
      onOk() {
        setUpdateLoading(true);
        syncMesDataMultiThread({
          startTime: orderTimeStart,
          endTime: orderTimeEnd,
        }).then((res: any) => {
          if (res.code === 200) {
            message.success(res.msg);
            refreshData();
            setUpdateLoading(false);
          } else {
            message.error(res.msg || '同步数据失败');
            setUpdateLoading(false);
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  return (
    <GridContent style={{ width: '80%', margin: '0 auto', padding: 20 }}>
      <div className={styles.pagemenu}>业务单据情况</div>
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        formRef={formRef}
        options={{ fullScreen: true, setting: false, density: false, search: false, reload: false }}
        tableAlertRender={false}
        toolBarRender={() => [
          <Space>
            <Button
              key="update"
              onClick={handleUpdate}
              loading={updateLoading}
              disabled={updateLoading}
            >
              更新运单
            </Button>
            <Button
              key="export"
              onClick={downLoadData}
              loading={exportLoading}
              disabled={exportLoading}
              type="primary"
            >
              导出
            </Button>
            <Tooltip title="自定义列" key="setting">
              <Popconfirm
                icon={<></>}
                placement="bottomRight"
                showCancel={false}
                title={
                  <Transfer
                    dataSource={foodSettleDisplayColumns}
                    listStyle={{ height: 350, width: 200 }}
                    titles={['显示列', '隐藏列']}
                    targetKeys={targetKeys}
                    onChange={onTransferChange}
                    render={(item) => item.title}
                  />
                }
              >
                <Button type="link" size="large" icon={<SettingOutlined />} />
              </Popconfirm>
            </Tooltip>
          </Space>,
        ]}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        request={async (params) => {
          setLoading(true);
          const { current, pageSize, orderTime, deptNoList } = params;
          const newParams = {
            pageNum: current,
            pageSize,
            deptNoList,
            orderTimeStart: Array.isArray(orderTime) ? orderTime[0] : '',
            orderTimeEnd: Array.isArray(orderTime) ? orderTime[1] : '',
          };
          delete params.current;
          let res = await queryMesDeliveryOrder(newParams);
          return res;
        }}
        bordered
        pagination={false}
      ></ProTable>
    </GridContent>
  );
}
