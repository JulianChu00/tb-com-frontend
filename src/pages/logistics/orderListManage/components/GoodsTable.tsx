/* eslint-disable @typescript-eslint/no-unused-expressions */
/*
 * @fileTile: 异常数据表格
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 08:16:09
 * @LastEditTime: 2024-10-15 15:01:42
 */
import React, { useContext, useEffect, useRef, useState } from 'react';
import type { FormInstance } from 'antd/es/form';
import { Table, Select, Popconfirm, Input, Form, Space, InputNumber, InputRef } from 'antd';
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import './goodsTable.less';
import DraggableModal from './DraggableModal';
const EditableContext = React.createContext<FormInstance<any> | null>(null);

interface Item {
  key: string;
  name: string;
  age: string;
  address: string;
}

interface EditableRowProps {
  index: number;
}
// 获取数组对象求和
const getArraySum = (arr: any, filed: string) => {
  let sum = 0;
  arr.map((item: any) => {
    sum += item[filed];
  });
  return sum;
};
const EditableRow: React.FC<EditableRowProps> = ({ index, ...props }) => {
  const [form] = Form.useForm();
  return (
    <Form form={form} component={false}>
      <EditableContext.Provider value={form}>
        <tr {...props} />
      </EditableContext.Provider>
    </Form>
  );
};

interface EditableCellProps {
  title: React.ReactNode;
  editable: boolean;
  children: React.ReactNode;
  dataIndex: keyof Item;
  record: Item;
  handleSave: (record: Item) => void;
}

const EditableCell: React.FC<EditableCellProps> = ({
  title,
  editable,
  children,
  dataIndex,
  record,
  handleSave,
  ...restProps
}) => {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<InputRef>(null);
  const form = useContext(EditableContext)!;

  useEffect(() => {
    if (editing) {
      inputRef.current!.focus();
    }
  }, [editing]);

  const toggleEdit = () => {
    setEditing(!editing);
    form.setFieldsValue({ [dataIndex]: record[dataIndex] });
  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      toggleEdit();
      handleSave({ ...record, ...values });
    } catch (errInfo) {}
  };

  let childNode = children;

  if (editable) {
    childNode = editing ? (
      <Form.Item
        style={{ margin: 0 }}
        name={dataIndex}
        // rules={[
        //   {
        //     required: dataIndex != 'remark',
        //     message: `${title}必填`,
        //   },
        // ]}
      >
        {['goodsNumber', 'goodsAvgWeight'].includes(dataIndex) ? (
          <InputNumber
            ref={inputRef}
            style={{}}
            placeholder="请输入"
            maxLength={50}
            precision={dataIndex == 'goodsNumber' ? 0 : 2}
            min={1}
            onPressEnter={save}
            onBlur={save}
          />
        ) : (
          ''
        )}
        {'remark' === dataIndex ? (
          <Input
            ref={inputRef}
            style={{}}
            placeholder="请输入"
            maxLength={dataIndex != 'remark' ? 50 : 1000}
            onPressEnter={save}
            onBlur={save}
          />
        ) : (
          ''
        )}
        {/* {['goodsType', 'remark'].includes(dataIndex) ? (
          <Input
            ref={inputRef}
            style={{}}
            placeholder="请输入"
            maxLength={dataIndex != 'remark' ? 50 : 1000}
            onPressEnter={save}
            onBlur={save}
          />
        ) : (
          <InputNumber
            ref={inputRef}
            style={{}}
            placeholder="请输入"
            maxLength={50}
            precision={dataIndex == 'goodsNumber' ? 0 : 2}
            min={1}
            onPressEnter={save}
            onBlur={save}
          />
        )} */}
      </Form.Item>
    ) : (
      <>
        <div
          className={`editable-cell-value-wrap ${
            !editable || (children[1] && children[1].toString().trim()) || dataIndex == 'remark'
              ? ''
              : 'error'
          }`}
          style={{ paddingRight: 24, minHeight: 24 }}
          onClick={toggleEdit}
        >
          {children}
        </div>
        <div
          style={{
            fontSize: 10,
            color: '#ff4d4f',
            display:
              !editable || (children[1] && children[1].toString().trim()) || dataIndex == 'remark'
                ? 'none'
                : 'block',
          }}
        >
          {/* 请输入信息 */}
        </div>
      </>
    );
  }

  return (
    <td {...restProps} className="editable-row">
      {childNode}
    </td>
  );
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
  isCollapse?: boolean;
  transportOrder?: any;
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
    isCollapse,
    transportOrder,
    specialOrderFlag,
  } = props;
  const orderGoods = isCollapse
    ? transportOrder?.transportGoods || []
    : detailInfo?.orderGoods || [];
  const proOrderChange = detailInfo.proOrderChange || [];
  const [draggableOpen, setDraggableOpen] = useState(false);
  orderGoods?.forEach((val) => {
    val.goodsNumber && (val.goodsNumber = parseInt(val.goodsNumber));
    val.goodsAvgWeight && (val.goodsAvgWeight = Number(val.goodsAvgWeight.toFixed(2)));
  });
  const { orderInfo: { orderType, orderNo } = {}, oneToMultiUnloadList = [] } = detailInfo;
  const isDisabled = (from !== 'orderList' || orderStatusObj.orderStatus == 3) && specialOrderFlag != 1;
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单
  const isSZOrder = orderType === '3'; // 送宰订单
  const isFeedOrder = orderType == '1'; // 饲料订单
  const [tableData, setTableData] = useState([]);
  let allGoodsType = isPigOrder ? allPigType : isFeedOrder ? allFeedType : [];

  // 检查货物类型是否存在于下拉数据中
  const isOrderTypeExist = (value: string) => {
    const existData = allGoodsType.filter((it) => it.dictValue === value) || [];
    if (existData && existData.length) {
      return true;
    }
    return false;
  };
  // useEffect(() => {
  //   setTableData(orderGoods);
  // }, [detailInfo, orderGoods]);

  const handleDelete = (id: React.Key) => {
    const newData = orderGoods.filter((item: { id: React.Key }) => item.id !== id);
    updateData(newData, 'orderGoods');
  };
  const handleAdd = async () => {
    const newData: DataType = {
      id: Date.now(),
      orderNo: orderNo,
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
    };
    if (isFeedOrder) {
      newData.goodsNumber = '1';
    }
    // 一车多卸
    if (isCollapse) {
      const new_oneToMultiUnloadList = oneToMultiUnloadList.map((it) => {
        if (it.id === transportOrder.id) {
          return {
            ...it,
            transportGoods: [...it.transportGoods, newData],
          };
        } else {
          return { ...it };
        }
      });
      updateData(new_oneToMultiUnloadList, 'oneToMultiUnloadList');
      return;
    }
    updateData([...orderGoods, newData], 'orderGoods');
  };
  // 一车多卸更新货物数据
  const handleUpdateGoodsRow = (row: any, key: string, value: any) => {
    const new_oneToMultiUnloadList = oneToMultiUnloadList.map((it) => {
      if (it.id === transportOrder.id) {
        return {
          ...it,
          transportGoods: it.transportGoods.map((good) => {
            if (good.id === row.id) {
              return {
                ...good,
                [key]: value,
              };
            } else {
              return { ...good };
            }
          }),
        };
      } else {
        return { ...it };
      }
    });
    updateData(new_oneToMultiUnloadList, 'oneToMultiUnloadList');
  };
  // 更新行-通用方法
  const handleUpdateRow = (row: any, key: any, value: any) => {
    const newData = { ...row };
    const copyTable = [...orderGoods];
    newData[key] = value;
    let index: number = 0;
    for (let i = 0; i < orderGoods.length; i++) {
      if (row.id === orderGoods[i].id) {
        index = i;
        break;
      }
    }
    copyTable.splice(index, 1, newData);
    // setTableData(copyTable);

    if (from !== 'orderList') {
      // 运输单
      updateTransportOrderInfo(key, copyTable, value, row);
    } else {
      // 订单  分为是否一车多卸
      // 一车多卸使用传入的方法存值
      if (isCollapse && handleUpdateGoodsRow) {
        handleUpdateGoodsRow(row, key, value);
        return;
      }

      updateData([...copyTable], 'orderGoods');
    }
  };

  const updateTransportOrderInfo = (key: string, data: any, value: number, row: any) => {
    const obj = {
      deathQuantity: 'deathQuantity',
      lackQuantity: 'lackQuantity',
      lossQuantity: 'lossQuantity',
    };
    // 取出编辑行之外数据中的死亡数
    const otherGoods = data.filter((it: any) => it.id !== row.id);
    const goodDeath = getArraySum(otherGoods, key) + value;
    updateOrderDetail({
      orderGoods: [...data],
      transportOrderInfo: {
        ...detailInfo.transportOrderInfo,
        [obj[key]]: goodDeath,
      },
    });
  };

  let defaultColumns = [];
  let defaultColumnsP: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
    {
      title: '货物名称/类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Select
            disabled={isDisabled}
            showSearch
            placeholder="请选择"
            value={from !== 'orderList' ? text : !isOrderTypeExist(text) ? null : text}
            status={from !== 'orderList' ? text : !isOrderTypeExist(text) ? 'error' : ''}
            options={allGoodsType}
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
            disabled={isDisabled}
            value={text}
            min={0}
            status={text > 0 ? '' : 'error'}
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
            value={text}
            min={0}
            placeholder="请输入"
            status={text > 0 ? '' : 'error'}
            disabled={isDisabled}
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
            value={text}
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
            value={text}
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
            value={text}
            placeholder="请输入"
            onChange={(e) => handleUpdateRow(record, 'remark', e.target?.value)}
          />
        );
      },
    },
  ];
  let defaultColumnsF: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
    {
      title: '货物名称/类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <>
            <Select
              showSearch
              placeholder="请选择"
              value={from !== 'orderList' ? text : !isOrderTypeExist(text) ? null : text}
              status={from !== 'orderList' ? text : !isOrderTypeExist(text) ? 'error' : ''}
              disabled={isDisabled}
              options={allGoodsType}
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
            value={text}
            min={0}
            placeholder="请输入"
            status={text > 0 ? '' : 'error'}
            disabled={true}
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
            value={text}
            min={0}
            placeholder="请输入"
            status={text > 0 ? '' : 'error'}
            disabled={isDisabled}
            onChange={(e) => handleUpdateRow(record, 'goodsAvgWeight', e)}
          />
        );
      },
    },
    // {
    //   title: '耗损数（KG）',
    //   dataIndex: 'lossQuantity',
    //   key: 'lossQuantity',
    //   align: 'center',
    //   render: (text: any, record: any) => {
    //     return (
    //       <InputNumber
    //         min={0}
    //         precision={2}
    //         max={record.goodsAvgWeight}
    //         disabled
    //         value={text}
    //         placeholder="请输入"
    //         onChange={(e) => handleUpdateRow(record, 'lossQuantity', e)}
    //       />
    //     );
    //   },
    // },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Input
            value={text}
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
            {orderGoods.length > 1 && editable ? (
              <Popconfirm title="确认删除吗?" onConfirm={() => handleDelete(record.id)}>
                <MinusOutlined />
              </Popconfirm>
            ) : null}
          </Space>
        );
      },
    },
  ];

  if (!isDisabled) {
    // isPigOrder
    //   ? (defaultColumns = defaultColumnsP.concat(editColumns))
    //   : (defaultColumns = defaultColumnsF.concat(editColumns));
    defaultColumns = defaultColumnsP.concat(editColumns)
  } else {
    // isPigOrder ? (defaultColumns = defaultColumnsP) : (defaultColumns = defaultColumnsF);
    defaultColumns = defaultColumnsP
  }
  const handleSave = (row: DataType) => {
    const newData = [...orderGoods];
    const index = newData.findIndex((item) => row.id === item.id);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    updateData(newData, 'orderGoods');
  };

  const components = {
    body: {
      row: EditableRow,
      cell: EditableCell,
    },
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
    <div style={{ marginTop: 16 }}>
      <DraggableModal
        detailInfo={detailInfo}
        draggableOpen={draggableOpen}
        setDraggableOpen={setDraggableOpen}
      />
      {proOrderChange?.length ? (
        <div className="tips">
          提示：生产端提报的需求发生变化，请点击查看变化情况【
          <a style={{ textDecoration: 'underline' }} onClick={() => setDraggableOpen(true)}>
            {proOrderChange?.[0]?.content?.split(';')?.[0]}...
          </a>
          】
        </div>
      ) : null}
      {/* {isDisabled ? (
        <div className="tips">提示：多车多派调度后的订单，货物信息暂不支持修改</div>
      ) : null} */}
      <Table
        dataSource={orderGoods}
        rowKey="id"
        columns={columns as ColumnTypes}
        pagination={false}
        size="small"
        bordered
      />
      <span className="tips">
        提示：如果存在多种货物，请每一个单独一行进行维护（每一个料号也需要区分），务必不要混在一行！
      </span>
    </div>
  );
};
export default GoodsTable;
