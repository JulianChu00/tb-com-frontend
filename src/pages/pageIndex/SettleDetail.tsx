import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Space, Image, Popconfirm, Modal, Tooltip, Transfer, Badge } from 'antd';
import moment from 'moment';
import _ from 'lodash';
import type { TransferItem } from 'antd/lib/transfer';

import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import type { ProColumns, ProFormInstance } from '@ant-design/pro-components';
import { exportData, getFormatDate, openNewRoute } from '@/utils/utils';
import {
  PAGE_PROPS,
  foodSettleDetailDisplayColumns,
  SETTLE_EXPORT_FOOD_DETAIL,
} from '@/utils/common';
import { getOwnRoleRegionList } from '@/services/Common';
import { dynamicTableSave, listByTableName } from '@/services/Logistics';
import { differenceBy, differenceWith, filter } from 'lodash';
import { SettingOutlined } from '@ant-design/icons';
import { queryMesDeliveryOrderDetail } from '@/services/ColdLogistics';
import ImagePreview from '@/components/ImagePreview';
const formatData = (data: string | any[]) => {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].deptId] = data[i].deptName;
  }
  return obj;
};

const getStatusColor = (status: number) => {
  const colorMap = {
    '待配送': '#000',
    '配送中': '#00BA46',
    '已配送': '#2586FF',
  };
  return colorMap[status];
};
export default function SettleDetail(props: any) {
  const deptNo = _.get(props, 'location.query.deptNo', '');
  const orderTime = _.get(props, 'location.query.orderTime', '');
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单

  const envHost = sessionStorage.getItem('host');
  // 表格loading
  const [loading, setLoading] = useState(false);
  const [deptList, setDeptList] = useState([]); //大区列表
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);
  const [imgIds, setImgIds] = useState([]);
  const [visible, setVisible] = useState(false);
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [deptName, setDeptName] = useState(''); //当前工厂名称
  useEffect(() => {
    getDisplayCol();
    getUserRegionList();
  }, []);
  const getDisplayCol = () => {
    listByTableName({ tableName: 'settle_food_detail' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(foodSettleDetailDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : foodSettleDetailDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(foodSettleDetailDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };

  const getQueryParams = () => {
    const formParams = formRef?.current?.getFieldsValue() || {};

    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    const { current, pageSize, ...rest } = formParams;
    const newParams = {
      deptNo,
      orderTime,
      pageNum: 1,
      pageSize: 99999999,
      ...rest,
    };
    return newParams;
  };
  const downLoadData = () => {
    const targetItem = foodSettleDetailDisplayColumns.filter((val: any) =>
      targetKeys.includes(val.key),
    );
    const new_list = differenceWith(
      SETTLE_EXPORT_FOOD_DETAIL,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const queryParams = getQueryParams();

    queryParams.columnList = new_list;
    setExportLoading(true);
    let params = queryParams;

    exportData(
      '/logistics/mesDeliveryOrder/detail/export',
      { ...params },
      setExportLoading,
      `${deptName}-${orderTime}运输单`,
      'post',
    );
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
    const new_displayColumns = foodSettleDetailDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'settle_food_detail',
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
  // 确认里程
  const handleConfirm = (record: any) => {
    openNewRoute(
      `/#/logistics/coldTransportOrder/detail?deliveryNo=${record.deliveryNo}&transportOrderNo=${record.transportOrderNo}`,
    );
  };
  const hideColumns = (key: any) => {
    return !displayColumns.some((val) => val.key === key);
  };
  const columns: ProColumns[] = [
    {
      title: '序号',
      width: 50,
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
      width: 100,
      hideInTable: hideColumns('orderTime'),

      search: false,
    },
    {
      title: '工厂',
      width: 120,
      ellipsis: true,
      dataIndex: 'deptName',
      key: 'deptName',
      hideInTable: hideColumns('deptName'),
      search: false,
    },
    {
      title: '供应商',
      width: 120,
      ellipsis: true,
      dataIndex: 'carrierName',
      hideInTable: hideColumns('carrierName'),
      key: 'carrierName',
    },
    {
      title: '车牌号',
      width: 80,
      ellipsis: true,
      dataIndex: 'plateNumber',
      hideInTable: hideColumns('plateNumber'),
      key: 'plateNumber',
    },
    {
      title: '司机',
      width: 60,
      ellipsis: true,
      dataIndex: 'driverName',
      key: 'driverName',
      hideInTable: hideColumns('driverName'),
      search: false,
    },
    {
      title: '联系方式',
      width: 100,
      ellipsis: true,
      dataIndex: 'telephone',
      key: 'telephone',
      hideInTable: hideColumns('telephone'),
      search: false,
    },
    {
      title: '状态',
      width: 90,
      ellipsis: true,
      dataIndex: 'concatStateDesc',
      key: 'concatStateDesc',
      hideInTable: hideColumns('concatStateDesc'),
      search: false,
      render:(text:any,record:any)=>{
        const {concatStateDesc}=record
        return <span style={{color:getStatusColor(concatStateDesc)}}>{concatStateDesc}</span>
      }
    },
    {
      title: '配送线路',
      width: 150,
      ellipsis: true,
      dataIndex: 'concatCustomerName',
      key: 'concatCustomerName',
      hideInTable: hideColumns('concatCustomerName'),
      search: false,
    },
    {
      title: '配送家数',
      width: 80,
      ellipsis: true,
      dataIndex: 'receiptNum',
      key: 'receiptNum',
      hideInTable: hideColumns('receiptNum'),
      search: false,
    },
    {
      title: '调度员',
      width: 80,
      ellipsis: true,
      dataIndex: 'dispatcher',
      hideInTable: hideColumns('dispatcher'),
      key: 'dispatcher',
    },
    {
      title: '车型',
      width: 120,
      ellipsis: true,
      dataIndex: 'carTypeDesc',
      key: 'carTypeDesc',
      hideInTable: hideColumns('carTypeDesc'),
      search: false,
    },
    {
      title: '司机提交里程',
      width: 100,
      ellipsis: true,
      dataIndex: 'submitValue',
      key: 'submitValue',
      hideInTable: hideColumns('submitValue'),
      search: false,
    },
    {
      title: '起始码表',
      width: 100,
      ellipsis: true,
      dataIndex: 'startFileIds',
      key: 'startFileIds',
      hideInTable: hideColumns('startFileIds'),
      search: false,
      render: (text: any, record: any) => {
        const { startFileIds } = record;
        const startFileList: any = startFileIds ? startFileIds?.split(';') : [];

        return startFileList.length ? (
          <Badge size="small" count={startFileList.length > 1 ? startFileList.length : 0}>
            <Image
              preview={{ visible: false }}
              width={80}
              height={50}
              src={`${envHost}logistics/fileUploadBase/download?id=${startFileList?.[0]}`}
              onClick={() => {
                setImgIds(startFileList);
                setTimeout(() => {
                  setVisible(true);
                }, 100);
              }}
            />
          </Badge>
        ) : (
          <></>
        );
      },
    },
    {
      title: '结束码表',
      width: 100,
      ellipsis: true,
      dataIndex: 'endFileIds',
      key: 'endFileIds',
      hideInTable: hideColumns('endFileIds'),
      search: false,
      render: (text: any, record: any) => {
        const { endFileIds } = record;
        const endFileIList: any = endFileIds ? endFileIds?.split(';') : [];

        return endFileIList.length ? (
          <Badge size="small" count={endFileIList.length > 1 ? endFileIList.length : 0}>
            <Image
              preview={{ visible: false }}
              width={80}
              height={50}
              src={`${envHost}logistics/fileUploadBase/download?id=${endFileIList?.[0]}`}
              onClick={() => {
                setImgIds(endFileIList);
                setTimeout(() => {
                  setVisible(true);
                }, 100);
              }}
            />
          </Badge>
        ) : (
          <></>
        );
      },
    },
    {
      title: '调度确认里程',
      width: 100,
      ellipsis: true,
      dataIndex: 'confirmMileage',
      key: 'confirmMileage',
      hideInTable: hideColumns('confirmMileage'),
      search: false,
    },
    {
      title: '货物吨重',
      width: 80,
      ellipsis: true,
      dataIndex: 'goodsWeight',
      key: 'goodsWeight',
      hideInTable: hideColumns('goodsWeight'),
      search: false,
    },
    {
      title: '装载率',
      width: 80,
      ellipsis: true,
      dataIndex: 'grossRate',
      key: 'grossRate',
      hideInTable: hideColumns('grossRate'),
      search: false,
    },
    {
      title: '操作',
      width: 90,
      ellipsis: true,
      dataIndex: 'action',
      key: 'action',
      search: false,
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Button
            type="link"
            onClick={() => {
              handleConfirm(record);
            }}
          >
            确认里程
          </Button>
        );
      },
    },
  ];
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  return (
    <GridContent>
      {visible ? (
        <ImagePreview imgVisible={visible} setImgVisible={setVisible} imgIds={imgIds} />
      ) : (
        ''
      )}
      <ProTable
        columns={columns}
        loading={loading}
        actionRef={ref}
        formRef={formRef}
        options={{ fullScreen: true, setting: false, density: false, search: false, reload: false }}
        tableAlertRender={false}
        toolBarRender={() => [
          <Space>
            <Button key="refresh" type="primary" onClick={refreshData}>
              刷新
            </Button>
            <Button
              key="export"
              onClick={downLoadData}
              loading={exportLoading}
              disabled={exportLoading}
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
                    dataSource={foodSettleDetailDisplayColumns}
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
        scroll={{ x: 1200 }}
        rowKey="id"
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        search={{
          defaultCollapsed: false, //默认是否关闭 false:默认展开
        }}
        bordered
        request={async (params) => {
          setLoading(true);
          const { current, pageSize, ...rest } = params;
          const newParams = {
            deptNo,
            orderTime,
            pageNum: current,
            pageSize,
            ...rest,
          };
          delete params.current;
          let res = await queryMesDeliveryOrderDetail(newParams);
          if (res.data.length) {
            setDeptName(res.data[0].deptName);
          }

          return res;
        }}
        pagination={{ ...PAGE_PROPS }}
      ></ProTable>
    </GridContent>
  );
}
