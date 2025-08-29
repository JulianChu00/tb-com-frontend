/* eslint-disable @typescript-eslint/no-unused-expressions */
/*

 * @fileTile:
 * @Description: 核对后货物数据-运输单
 * @Autor: zsf
 * @Date: 2023-03-07 09:12:12
 * @LastEditTime: 2024-04-11 15:16:29
 */

import React, { useContext, useEffect, useRef, useState } from 'react';
import type { FormInstance } from 'antd/es/form';
import type { InputRef } from 'antd';
import styles from '../dispatchStyle.less';
import {
  Table,
  Select,
  Popconfirm,
  Input,
  Form,
  Space,
  InputNumber,
  Divider,
  Badge,
  Image,
} from 'antd';
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import './goodsTable.less';
import { hasPermis, hasRole } from '@/utils/utils';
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
    } catch (errInfo) {
      console.log('Save failed:', errInfo);
    }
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
  orderNo: string;
  goodsType: string;
  goodsNumber: string;
  goodsAvgWeight: string;
  customerName: string;
  customerTelphone: string;
  customerAddr: string;
  deliveryTime: string;
  goodsStatus: string;
  remark: string;
  createBy: string;
  updateBy: string;
  createTime: string;
  updateTime: string;
  mark: string;
}

type ColumnTypes = Exclude<EditableTableProps['columns'], undefined>;
interface DetailInfo {
  transportGoodsList: any[];
  orderInfo: object;
  orderNode?: any[];
  transportOrderNode?: any[];
  orderVehicle?: any[];
  transportOrderVehicle?: any[];
}
interface GoodsTableProps {
  detailInfo: DetailInfo;
  editable: boolean;
  from: string;
  updateData: (arrayData: any[], key: string) => void;
  allPigType: [];
  allFeedType: [];
}
const GoodsTable: React.FC<GoodsTableProps> = (props) => {
  const { detailInfo, updateData, updateOrderDetail, editable, from, allPigType, allFeedType } =
    props;
  const transportOrderInfo = detailInfo.transportOrderInfo || {};

  const transportGoodsList = detailInfo.transportGoodsList || [];
  transportGoodsList &&
    transportGoodsList.forEach((val) => {
      val.goodsNumber && (val.goodsNumber = parseInt(val.goodsNumber));
      val.goodsAvgWeight && (val.goodsAvgWeight = Number(val.goodsAvgWeight.toFixed(2)));
    });
  const { orderInfo: { orderType } = {}, nodeRequiredList } = detailInfo;
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单
  const isSZOrder = orderType === '3'; // 送宰订单
  const isFeedOrder = orderType == '1'; // 饲料订单
  const isDisabled =
    transportOrderInfo.status == '5' ||
    transportOrderInfo.operationStatus == '2' ||
    hasRole('zcnq');
  let allGoodsType = isPigOrder ? allPigType : isFeedOrder ? allFeedType : [];
  const envHost = sessionStorage.getItem('host');

  // 检查货物类型是否存在于下拉数据中
  const isOrderTypeExist = (value: string) => {
    const existData = allGoodsType.filter((it) => it.dictValue === value) || [];
    if (existData && existData.length) {
      return true;
    }
    return false;
  };

  const handleDelete = (id: React.Key) => {
    const newData = transportGoodsList.filter((item: { id: React.Key }) => item.id !== id);
    updateData(newData, 'transportGoodsList');
  };
  const handleAdd = async () => {
    const newData: DataType = {
      id: Date.now(),
      orderNo: '',
      goodsType: '',
      goodsNumber: '',
      goodsAvgWeight: '',
      customerName: '',
      customerTelphone: '',
      customerAddr: '',
      deliveryTime: '',
      goodsStatus: '',
      remark: '',
      createBy: '',
      updateBy: '',
      createTime: '',
      updateTime: '',
      mark: '',
    };
    if (isFeedOrder) {
      newData.goodsNumber = '1';
    }
    updateData([...transportGoodsList, newData], 'transportGoodsList');
  };
  // 更新行-通用方法
  const handleUpdateRow = (row: any, key: any, value: any) => {
    const newData = { ...row };
    const copyTable = [...transportGoodsList];
    newData[key] = value;
    let index: number = 0;
    for (let i = 0; i < transportGoodsList.length; i++) {
      if (row.id === transportGoodsList[i].id) {
        index = i;
        break;
      }
    }
    copyTable.splice(index, 1, newData);
    updateTransportOrderInfo(key, copyTable, value, row);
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
      transportGoodsList: [...data],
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
            showSearch
            // value={from !== 'orderList' ? text : !isOrderTypeExist(text) ? '' : text}
            // status={from !== 'orderList' ? text : !isOrderTypeExist(text) ? 'error' : ''}
            value={!isOrderTypeExist(text) ? '' : text}
            status={!isOrderTypeExist(text) ? 'error' : ''}
            options={allGoodsType}
            fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            onChange={(value, option) => handleUpdateRow(record, 'goodsType', value)}
            style={{ width: '100%' }}
            disabled={isDisabled}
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
          <>
            <InputNumber
              value={text}
              onChange={(e) => handleUpdateRow(record, 'goodsNumber', e)}
              disabled={isDisabled}
              className={`${
                isDisabled || (text !== null && text > 0) ? '' : styles.error
              }`}
            />
            <div
              style={{
                fontSize: 10,
                color: '#ff4d4f',
                display: isDisabled || (text !== null && text > 0) ? 'none' : 'block',
              }}
            >
              必填且大于零
            </div>
          </>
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
          <>
            <InputNumber
              value={text}
              onChange={(e) => handleUpdateRow(record, 'goodsAvgWeight', e)}
              disabled={isDisabled}
              className={`${
                  isDisabled || (text !== null && text > 0) ? '' : styles.error
              }`}
            />
            <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  display: isDisabled || (text !== null && text > 0) ? 'none' : 'block',
                }}
              >
                必填且大于零
            </div>
          </>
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
            onChange={(e) => handleUpdateRow(record, 'deathQuantity', e)}
            disabled={isDisabled}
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
            onChange={(e) => handleUpdateRow(record, 'lackQuantity', e)}
            disabled={isDisabled}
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
            onChange={(e) => handleUpdateRow(record, 'remark', e.target?.value)}
            disabled={isDisabled}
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
              // value={from !== 'orderList' ? text : !isOrderTypeExist(text) ? '' : text}
              // status={from !== 'orderList' ? text : !isOrderTypeExist(text) ? 'error' : ''}
              value={!isOrderTypeExist(text) ? '' : text}
              status={!isOrderTypeExist(text) ? 'error' : ''}
              options={allGoodsType}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              onChange={(value, option) => handleUpdateRow(record, 'goodsType', value)}
              style={{ width: '100%' }}
              disabled={isDisabled}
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
            onChange={(e) => handleUpdateRow(record, 'goodsNumber', e)}
            disabled={isDisabled}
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
            onChange={(e) => handleUpdateRow(record, 'goodsAvgWeight', e)}
            disabled={isDisabled}
          />
        );
      },
    },
    {
      title: '过磅重量（吨）',
      dataIndex: 'weighWeight',
      key: 'weighWeight',
      align: 'center',
      render: (text: any, { weighWeight }: any) => {
        return <span>{weighWeight || '-'}</span>;
      },
    },
    {
      title: '出库/磅单',
      dataIndex: 'file',
      key: 'file',
      align: 'center',
      render: () => {
        const node = nodeRequiredList.find((val: any) => val.nodeName === '装货点');
        const attachmentValue = node?.outboundAttachmentValue?.split(',')?.[0];
        return attachmentValue ? (
          <Badge size="small" count={0}>
            <Image
              width={80}
              height={50}
              src={`${envHost}logistics/fileUploadBase/download?id=${attachmentValue}`}
            />
          </Badge>
        ) : (
          <></>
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
            max={record.goodsAvgWeight}
            value={text}
            onChange={(e) => handleUpdateRow(record, 'lossQuantity', e)}
            disabled={isDisabled}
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
            onChange={(e) => handleUpdateRow(record, 'remark', e.target?.value)}
            disabled={isDisabled}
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
      render: (_, record: { id: React.Key }) => {
        return (
          <Space>
            {editable ? <PlusOutlined onClick={handleAdd} /> : null}
            {transportGoodsList.length > 1 && editable ? (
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
    const newData = [...transportGoodsList];
    const index = newData.findIndex((item) => row.id === item.id);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    updateData(newData, 'transportGoodsList');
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
    <>
      <Divider>收货信息</Divider>
      <Table
        dataSource={transportGoodsList}
        rowKey="id"
        columns={columns as ColumnTypes}
        pagination={false}
        size="small"
        bordered
      />
    </>
  );
};
export default GoodsTable;
