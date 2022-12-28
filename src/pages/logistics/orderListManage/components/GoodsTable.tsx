/* eslint-disable @typescript-eslint/no-unused-expressions */
/*
 * @fileTile: 异常数据表格
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 08:16:09
 * @LastEditTime: 2022-07-14 11:25:42
 */
import React, { useContext, useEffect, useRef, useState } from 'react';
import { InputNumber, InputRef } from 'antd';
import type { FormInstance } from 'antd/es/form';
import { Table, Button, Popconfirm, Input, Form, Space } from 'antd';
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import './goodsTable.less';
import { includes } from 'lodash';
import { getDictByType } from '@/services/System';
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
        {['goodsType', 'remark'].includes(dataIndex) ? (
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
        )}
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
          请输入信息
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
  orderGoods: any[];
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
}
const GoodsTable: React.FC<GoodsTableProps> = (props) => {
  const { detailInfo, updateData, editable, from } = props;
  const orderGoods = detailInfo.orderGoods || [];
  const { orderInfo: { orderType } = {} } = detailInfo;
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单
  const isFeedOrder = orderType == '1'; // 饲料订单

  orderGoods &&
    orderGoods.forEach((val) => {
      val.goodsNumber && (val.goodsNumber = parseInt(val.goodsNumber));
      val.goodsAvgWeight && (val.goodsAvgWeight = Number(val.goodsAvgWeight.toFixed(2)));
    });
  const dataSource = orderGoods;

  const handleDelete = (id: React.Key) => {
    const newData = dataSource.filter((item: { id: React.Key }) => item.id !== id);
    updateData(newData, 'orderGoods');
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
    if(isFeedOrder){
      newData.goodsNumber = '1'
    }
    // setDataSource([...dataSource, newData]);
    updateData([...dataSource, newData], 'orderGoods');
  };
  let goodsNumberTitle = isPigOrder ? '猪只数量（头数）' : '饲料数量';
  let goodsAvgWeightTitle = isPigOrder ? '猪只均重（KG）' : '饲料重量（KG）';
  let defaultColumns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
    {
      title: '货物名称/类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      editable: editable,
      align: 'center',
    },
    {
      title: goodsNumberTitle,
      dataIndex: 'goodsNumber',
      key: 'goodsNumber',
      editable: editable,
      align: 'center',
    },
    {
      title: goodsAvgWeightTitle,
      dataIndex: 'goodsAvgWeight',
      key: 'goodsAvgWeight',
      editable: editable,
      align: 'center',
    },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      editable: editable,
      align: 'center',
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
    defaultColumns = defaultColumns.concat(editColumns);
  }
  const handleSave = (row: DataType) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => row.id === item.id);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    // setDataSource(newData);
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
    <>
      <span className="tips">
        提示：如果存在多种货物，请每一个单独一行进行维护（每一个料号也需要区分），务必不要混在一行！
      </span>
      <Table
        components={components}
        dataSource={dataSource}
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
