/* eslint-disable @typescript-eslint/no-unused-expressions */
/*
 * @fileTile: 异常数据表格
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 08:16:09
 * @LastEditTime: 2023-04-13 09:42:46
 */
import React, { useContext, useEffect, useRef, useState } from 'react';
import type { FormInstance } from 'antd/es/form';
import { Table, Select, Popconfirm, Input, Form, Space, InputNumber, InputRef } from 'antd';
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import './flexibleGoodsTable.less';
import DraggableModal from './DraggableModal';
import { getCarList } from '@/services/Basic';
import ProTable from '@ant-design/pro-table';

// 获取数组对象求和
const getArraySum = (arr: any, filed: string) => {
  let sum = 0;
  arr.map((item: any) => {
    sum += item[filed];
  });
  return sum;
};

type EditableTableProps = Parameters<typeof Table>[0];

interface DataType {
  id: number;
  orderNo: string | null;
  goodsType: string | null;
  goodsNumber: string | null;
  goodsAvgWeight: string | null;
  customerName: string | null;
  customerTelphone: string | null;
  customerAddr: string | null;
  deliveryTime: string | null;
  goodsStatus: string | null;
  remark: string | null;
  createBy: string | null;
  updateBy: string | null;
  createTime: string | null;
  updateTime: string | null;
  mark: string | null;
}

type ColumnTypes = Exclude<EditableTableProps['columns'], undefined>;
interface DetailInfo {
  orderGoods: any[];
  orderInfo: object;
  orderNode?: any[];
  transportOrderNode?: any[];
  orderVehicle?: any[];
  transportOrderVehicle?: any[];
  transportOrderInfo: object;
}
interface GoodsTableProps {
  detailInfo: DetailInfo;
  editable: boolean;
  from: string;
  updateOrderDetail: (data: any) => void;
  updateData: (arrayData: any[], key: string) => void;
  allPigType: [];
  allFeedType: [];
  orderStatusObj?: any;
}
const GoodsTable: React.FC<GoodsTableProps> = (props) => {
  const {
    orderStatusObj,
    detailInfo,
    updateData,
    updateOrderDetail,
    editable,
    from,
    allPigType,
    allFeedType,
    goodsTypeOptions,
    onGoodsChange,
    batchNo,
    currentKey,
  } = props;
  const orderGoods = detailInfo.orderGoods || [];
  const proOrderChange = detailInfo.proOrderChange || [];
  const { orderInfo: { orderType } = {}, orderVehicle } = detailInfo;
  const [draggableOpen, setDraggableOpen] = useState(false);
  orderGoods?.forEach((val) => {
    val.goodsNumber && (val.goodsNumber = parseInt(val.goodsNumber));
    val.goodsAvgWeight && (val.goodsAvgWeight = Number(val.goodsAvgWeight.toFixed(2)));
    if (orderVehicle?.length == 1) val.carNo = orderVehicle[0].carNo;
  });
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单
  const isSZOrder = orderType === '3'; // 送宰订单
  const isFeedOrder = orderType == '1'; // 饲料订单
  const [tableData, setTableData] = useState([]);
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const [dataSource, setDataSource] = useState<any>([]); // 所有车牌号
  let allGoodsType = isPigOrder ? allPigType : isFeedOrder ? allFeedType : [];

  // 检查货物类型是否存在于下拉数据中
  const isOrderTypeExist = (value: string) => {
    const existData = allGoodsType.filter((it) => it.dictValue === value) || [];
    if (existData && existData.length) {
      return true;
    }
    return false;
  };

  const getAllCar = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setAllPlateNumber(res.data);
      }
    });
  };
  useEffect(() => {
    if (orderVehicle?.length) {
      const newData = orderGoods.map((val, idx) => {
        return {
          ...val,
          carNo: orderVehicle?.length == 1 ? orderVehicle[0].carNo : null,
          batchNum: batchNo || idx + 1,
        };
      });
      setDataSource(newData);
      onGoodsChange(newData);
    }
  }, [orderVehicle, orderGoods]);
  const handleDelete = (id: React.Key) => {
    const newData = dataSource.filter((item: { id: React.Key }) => item.id !== id);
    setDataSource(newData);
    onGoodsChange(newData);
  };
  const handleAdd = async () => {
    const newData: DataType = {
      id: Date.now(),
      orderNo: null,
      goodsType: null,
      goodsNumber: null,
      goodsAvgWeight: null,
      customerName: null,
      customerTelphone: null,
      customerAddr: null,
      deliveryTime: null,
      goodsStatus: null,
      remark: null,
      createBy: null,
      updateBy: null,
      createTime: null,
      updateTime: null,
      mark: null,
      carNo: orderVehicle?.length == 1 ? orderVehicle[0].carNo : null,
      batchNum: batchNo || dataSource.length + 1,
    };
    if (isFeedOrder) {
      newData.goodsNumber = '1';
    }
    setDataSource([...dataSource, newData]);
    onGoodsChange([...dataSource, newData]);
    // updateData([...orderGoods, newData], 'orderGoods');
  };
  // 更新行-通用方法
  const handleUpdateRow = (row: any, key: any, value: any) => {
    const newData = { ...row };
    const copyTable = [...dataSource];
    newData[key] = value;
    let index: number = 0;
    for (let i = 0; i < dataSource.length; i++) {
      if (row.id === dataSource[i].id) {
        index = i;
        break;
      }
    }
    copyTable.splice(index, 1, newData);
    setDataSource(copyTable);
    onGoodsChange(copyTable);
  };

  let defaultColumns = [];
  const defaultColumnsP: any = [
    {
      title: '选择车辆',
      dataIndex: 'carNo',
      key: 'carNo',
      align: 'center',
      width: 120,
      hideInTable: currentKey == '1',
      render: (text: any, record: any) => {
        return (
          <Select
            disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
            showSearch
            placeholder="请选择"
            value={record.carNo}
            status={!record.carNo ? 'error' : ''}
            options={orderVehicle}
            fieldNames={{ label: 'carNo', value: 'carNo' }}
            onChange={(value, option) => handleUpdateRow(record, 'carNo', value)}
            style={{ width: '100%' }}
          />
        );
      },
    },
    {
      title: '货物名称/类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      align: 'center',
      width: 120,
      render: (text: any, record: any) => {
        return (
          <Select
            disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
            showSearch
            placeholder="请选择"
            value={record.goodsType}
            status={!record.goodsType ? 'error' : ''}
            options={goodsTypeOptions}
            fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            onChange={(value, option) => handleUpdateRow(record, 'goodsType', value)}
            style={{ width: '100%' }}
          />
        );
      },
    },
    {
      title: '猪只数量（头数）',
      dataIndex: 'goodsNumber',
      key: 'goodsNumber',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
            value={record.goodsNumber}
            min={0}
            status={record.goodsNumber > 0 ? '' : 'error'}
            placeholder="请输入"
            onChange={(e) => handleUpdateRow(record, 'goodsNumber', e)}
          />
        );
      },
    },
    {
      title: '猪只均重（KG）',
      dataIndex: 'goodsAvgWeight',
      key: 'goodsAvgWeight',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            value={record.goodsAvgWeight}
            min={0}
            placeholder="请输入"
            status={record.goodsAvgWeight > 0 ? '' : 'error'}
            disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
            onChange={(e) => handleUpdateRow(record, 'goodsAvgWeight', e)}
          />
        );
      },
    },
    {
      title: '死亡数（头）',
      dataIndex: 'deathQuantity',
      key: 'deathQuantity',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            max={record.goodsNumber}
            min={0}
            precision={2}
            value={record.deathQuantity}
            placeholder="请输入"
            disabled
            onChange={(e) => handleUpdateRow(record, 'deathQuantity', e)}
          />
        );
      },
    },
    {
      title: '缺少数（头）',
      dataIndex: 'lackQuantity',
      key: 'lackQuantity',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            min={0}
            precision={2}
            max={record.goodsNumber}
            value={record.lackQuantity}
            placeholder="请输入"
            disabled
            onChange={(e) => handleUpdateRow(record, 'lackQuantity', e)}
          />
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Input
            value={record.remark}
            placeholder="请输入"
            onChange={(e) => handleUpdateRow(record, 'remark', e.target?.value)}
          />
        );
      },
    },
  ];
  const defaultColumnsF: any = [
    {
      title: '选择车辆',
      dataIndex: 'carNo',
      key: 'carNo',
      align: 'center',
      width: 120,
      hideInTable: currentKey == '1',
      render: (text: any, record: any) => {
        return (
          <Select
            disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
            showSearch
            placeholder="请选择"
            value={record.carNo}
            status={!record.carNo ? 'error' : ''}
            options={orderVehicle}
            fieldNames={{ label: 'carNo', value: 'carNo' }}
            onChange={(value, option) => handleUpdateRow(record, 'carNo', value)}
            style={{ width: '100%' }}
          />
        );
      },
    },
    {
      title: '货物名称/类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      align: 'center',
      width: 120,
      render: (text: any, record: any) => {
        return (
          <>
            <Select
              showSearch
              placeholder="请选择"
              value={record.goodsType}
              status={!record.goodsType ? 'error' : ''}
              disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
              options={goodsTypeOptions}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              onChange={(value, option) => handleUpdateRow(record, 'goodsType', value)}
              style={{ width: '100%' }}
            />
          </>
        );
      },
    },
    {
      title: '饲料数量',
      dataIndex: 'goodsNumber',
      key: 'goodsNumber',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            value={record.goodsNumber}
            min={0}
            placeholder="请输入"
            status={record.goodsNumber > 0 ? '' : 'error'}
            disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
            onChange={(e) => handleUpdateRow(record, 'goodsNumber', e)}
          />
        );
      },
    },
    {
      title: '饲料重量（KG）',
      dataIndex: 'goodsAvgWeight',
      key: 'goodsAvgWeight',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            value={record.goodsAvgWeight}
            min={0}
            placeholder="请输入"
            status={record.goodsAvgWeight > 0 ? '' : 'error'}
            disabled={from !== 'orderList' || orderStatusObj.orderStatus == 3}
            onChange={(e) => handleUpdateRow(record, 'goodsAvgWeight', e)}
          />
        );
      },
    },
    {
      title: '耗损数（KG）',
      dataIndex: 'lossQuantity',
      key: 'lossQuantity',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <InputNumber
            min={0}
            precision={2}
            max={record.lossQuantity}
            disabled
            value={record.lossQuantity}
            placeholder="请输入"
            onChange={(e) => handleUpdateRow(record, 'lossQuantity', e)}
          />
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Input
            value={record.remark}
            disabled
            placeholder="请输入"
            onChange={(e) => handleUpdateRow(record, 'remark', e.target?.value)}
          />
        );
      },
    },
  ];
  const editColumns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
    {
      title: '操作',
      dataIndex: 'operation',
      align: 'center',
      width: 100,
      render: (_, record: { id: React.Key }) => {
        return (
          <Space size={14}>
            {editable ? <PlusOutlined onClick={handleAdd} /> : null}
            {dataSource.length > 1 && editable ? (
              <Popconfirm title="确认删除吗?" onConfirm={() => handleDelete(record.id)}>
                <MinusOutlined />
              </Popconfirm>
            ) : null}
          </Space>
        );
      },
    },
  ];

  if (from == 'orderList') {
    isPigOrder
      ? (defaultColumns = defaultColumnsP.concat(editColumns))
      : (defaultColumns = defaultColumnsF.concat(editColumns));
  } else {
    isPigOrder ? (defaultColumns = defaultColumnsP) : (defaultColumns = defaultColumnsF);
  }
  const handleSave = (row: DataType) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => row.id === item.id);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    setDataSource(newData);
  };

  const columns = defaultColumns.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record: DataType) => ({
        record,
        editable: col.editable,
        dataIndex: col.dataIndex,
        title: col.title,
        handleSave,
      }),
    };
  });
  return (
    <div style={{ marginTop: 16 }} className="goodsGroup">
      <ProTable
        dataSource={dataSource}
        toolBarRender={false}
        search={false}
        rowKey="id"
        columns={columns}
        pagination={false}
        size="small"
        bordered
      />
    </div>
  );
};
export default GoodsTable;
