/*
 * @fileTile: 调度信息表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-29 08:46:19
 * @LastEditTime: 2022-08-05 13:21:55
 */

import React, { useContext, useEffect, useRef, useState } from 'react';
import type { InputRef } from 'antd';
import type { FormInstance } from 'antd/es/form';
import { Table,Input, Form } from 'antd';
import { history } from 'umi';
import '../dispatch.less'
const EditableContext = React.createContext<FormInstance<any> | null>(null);
interface Item {
  carrierName: string;
  carNo: string;
  driverName: string;
  telephone: string;
  transportOrderNo: string;
  remark: string;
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
  //   settingformdata,
  ...restProps
}) => {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<InputRef>(null);
  const form = useContext(EditableContext)!;
  const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
  // eslint-disable-next-line @typescript-eslint/no-unused-expressions
  //   settingformdata && settingformdata(form);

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
        //     required: !['orderNo', 'remark'].includes(dataIndex),
        //     message: `${title}必填`,
        //   },
        // ]}
      >
        <Input
          ref={inputRef}
          placeholder="请输入"
          maxLength={dataIndex != 'remark' ? 50 : 1000}
          onPressEnter={save}
          onBlur={save}
        />
      </Form.Item>
    ) : (
      <>
        <div
          className={`editable-cell-value-wrap ${
            !editable ||
            (dataIndex != 'telephone' && children[1] && children[1].toString().trim()) ||
            (dataIndex == 'telephone' && children[1] && phoneReg.test(children[1])) ||
            dataIndex == 'remark'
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
              !editable ||
              (dataIndex !== 'telephone' && children[1] && children[1].toString().trim()) ||
              (dataIndex == 'telephone' && children[1] && phoneReg.test(children[1])) ||
              dataIndex == 'remark'
                ? 'none'
                : 'block',
          }}
        >
          {dataIndex == 'telephone' && children[1] && !phoneReg.test(children[1])
            ? '只支持手机号码格式输入'
            : '请输入信息'}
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

const CarrierMsg: React.FC = (props: any) => {
  // const { detailInfo, updateOrderDetail, editable, from, orderStatusObj } = props;
  const { orderVehicleList, updateOrderDetail,editable ,orderStatusObj} = props;
  const dataSource = orderVehicleList || [];


  const toTransportOrderDetail = (transportOrderNo:string) => {
    history.push({
      pathname: '/logistics/coldChainOrder/transportOrderDetail',
      query: { transportOrderNo, from: 'transportOrder' },
    });
  };
  const defaultColumns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
    {
      title: '承运商',
      dataIndex: 'carrierName',
      key: 'carrierName',
      editable:
        editable &&
        (!orderStatusObj.orderStatus || ['1', '4'].includes(orderStatusObj.orderStatus)),
      align: 'center',
    },
    {
      title: '车牌号',
      dataIndex: 'carNo',
      key: 'carNo',
      editable:
        editable &&
        (!orderStatusObj.orderStatus || ['1', '4'].includes(orderStatusObj.orderStatus)),
      align: 'center',
    },
    {
      title: '驾驶员',
      dataIndex: 'driverName',
      key: 'driverName',
      editable:
        editable &&
        (!orderStatusObj.orderStatus || ['1', '4'].includes(orderStatusObj.orderStatus)),
      align: 'center',
    },
    {
      title: '联系方式',
      dataIndex: 'telephone',
      key: 'telephone',
      editable:
        editable &&
        (!orderStatusObj.orderStatus || ['1', '4'].includes(orderStatusObj.orderStatus)),
      align: 'center',
    },
    {
      title: '运输单',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      editable: false,
      align: 'center',
      render: (text: any) => {
        return (
          <a
            style={{ textDecoration: 'underline' }}
            onClick={() => {
              toTransportOrderDetail(text);
            }}
          >
            {text}
          </a>
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      editable:
        editable &&
        (!orderStatusObj.orderStatus || ['1', '4'].includes(orderStatusObj.orderStatus)),
      align: 'center',
    },
 
  ];
  const handleSave = (row: DataType) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => row.id === item.id);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    // setDataSource(newData);
    updateOrderDetail(newData, 'orderVehicleList');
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
export default CarrierMsg;
