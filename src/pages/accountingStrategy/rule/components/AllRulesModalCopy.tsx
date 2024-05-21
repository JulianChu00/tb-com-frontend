import React, { useMemo, useState } from 'react';
import { Modal, Button, Form, Table, Input, Select } from 'antd';
const { Option } = Select;

const originData = [
  {
    aaa: '111',
    id: '111',
    bbb: '',
  },
];
interface Item {
  id: string;
  name: string;
  age: number;
  address: string;
}
export default function AllRulesModalCopy(props: any) {
  const [selectInfo, setSelectInfo] = useState({});
  const { allRuleVisible, setAllRuleVisible } = props;
  const handleCancel = () => {
    setAllRuleVisible(false);
  };
  const isEditing = (record) => record.id === selectInfo.id;
  const [form] = Form.useForm();
  const [tableData, setTableData] = useState(originData);
  const save = async (key: React.Key) => {
    try {
      const row = (await form.validateFields()) as Item;

      const newData = [...tableData];
      const index = newData.findIndex((item) => key === item.id);
      if (index > -1) {
        const item = newData[index];
        newData.splice(index, 1, {
          ...item,
          ...row,
        });
        setTableData(newData);
        setSelectInfo({});
      } else {
        newData.push(row);
        setTableData(newData);
        setSelectInfo({});
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
  };

  const columns = useMemo(() => {
    return [
      {
        title: '车牌号',
        dataIndex: 'name',
        // 用于确定需要编辑的字段
        editable: true,
        // 编辑时对应的 form 类型
        componentType: 'select',
        message: '请选择车牌',
      },
      {
        title: (
          <>
            <span>尿素费</span>
            <br />
            <span>(元/KM)</span>
          </>
        ),
        editable: true,
        dataIndex: 'age',
        componentType: 'inputNumber',
        message: '请输入',
      },
      {
        title: (
          <>
            <span>公里补贴费</span>
            <br />
            <span>(元/KM)</span>
          </>
        ),
        dataIndex: 'sex',
        editable: true,
        componentType: 'inputNumber',
        message: '请输入',
      },
      {
        title: (
          <>
            <span>租赁费</span>
            <br />
            <span>(包月)</span>
          </>
        ),
        dataIndex: 'sex',
        editable: true,
        componentType: 'inputNumber',
        message: '请输入',
      },
      {
        title: (
          <>
            <span>里程单价</span>
            <br />
            <span>(元/KM)</span>
          </>
        ),
        dataIndex: 'sex',
        editable: true,
        componentType: 'inputNumber',
        message: '请输入',
      },
      {
        title: (
          <>
            <span>吨位单价</span>
            <br />
            <span>(元/吨)</span>
          </>
        ),
        dataIndex: 'sex',
        editable: true,
        componentType: 'inputNumber',
        message: '请输入',
      },
      {
        title: '备注说明',
        dataIndex: 'sex',
        editable: true,
        componentType: 'inputNumber',
        message: '请输入200字以内汉字',
      },
      {
        title: '操作',
        dataIndex: '',
        width: 100,
        fixed: 'right',
        render: (text, record) => {
          // 判断是否进入编辑状态
          const editable = isEditing(record);
          return editable ? (
            <div>
              <Button
                type="link"
                onClick={() => {
                  save(record.id);
                }}
              >
                保存
              </Button>
              <Button type="link" onClick={() => setSelectInfo({})}>
                取消
              </Button>
            </div>
          ) : (
            <div>
              <Button type="link" onClick={() => setSelectInfo(record)}>
                编辑
              </Button>
            </div>
          );
        },
      },
    ];
  }, [isEditing, selectInfo]);

  const mergedColumns = columns.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record) => ({
        record,
        type: col.componentType,
        message: col.message,
        dataIndex: col.dataIndex,
        editing: isEditing(record),
      }),
    };
  });

  const { Item } = Form;
  const EditableCell = ({
    editing,
    dataIndex,
    message,
    type,
    record,
    index,
    children,
    ...resetProps
  }) => {
    const inputNode =
      type === 'select' ? (
        <Select>
          <Option key="1" value="1">
            111
          </Option>
        </Select>
      ) : (
        <Input placeholder={message} />
      );
    return (
      <td {...resetProps}>
        {editing ? (
          <Item
            name={dataIndex}
            style={{ margin: 0 }}
            rules={[{ required: true, message: message }]}
          >
            {inputNode}
          </Item>
        ) : (
          children
        )}
      </td>
    );
  };

  return (
    <Modal
      width={'80%'}
      title="指定车辆结算规则详情(物流公司对承运商结算车辆)22"
      visible={allRuleVisible}
      onCancel={handleCancel}
      footer={null}
    >
      <Form component={false}>
        <Table
          rowKey="id"
          components={{
            body: {
              cell: EditableCell,
            },
          }}
          dataSource={tableData}
          columns={mergedColumns}
        />
      </Form>
    </Modal>
  );
}
