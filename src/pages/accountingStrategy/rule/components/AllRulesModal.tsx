/*
 * @fileTile:
 * @Description: 所有业务类型规则
 * @Autor: zsf
 * @Date: 2023-02-27 11:03:19
 * @LastEditTime: 2023-02-27 15:49:10
 */

import React, { useState } from 'react';
import { Modal, Table, Button, InputNumber, Input, Select, Space, message } from 'antd';
import { EditOutlined, DeleteOutlined ,SearchOutlined} from '@ant-design/icons';
import FixedFeeModal from './FixedFeeModal';

const { Option } = Select;
const { Search } = Input;

export default function AllRulesModal(props: any) {
  const { allRuleVisible, setAllRuleVisible } = props;
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [fixedFeeModalVisible, setFixedFeeModalVisible] = useState(false); // 固定费用计费项弹窗
  const [selectItem,setSelectItem]=useState({})
  // 查询参数
  const [queryParams, setQueryParams] = useState({
    pageNum: 1,
    pageSize: 10,
    plateNumber: '',
  });

  const handleCancel = () => {
    setAllRuleVisible(false);
  };

  const handleSearch = (value: string) => {
    const params = {
      ...queryParams,
      plateNumber: value,
    };
    setQueryParams({
      ...params,
    });
    queryData(params);
  };
  //   查询接口
  const queryData = (params: any) => {};

  const inputChange = (name: string, val: any, record: any) => {
    const newData: any = { ...record };
    const copyTable = [...tableData];
    newData[name] = val;
    let index: number = 0;
    for (let i = 0; i < tableData.length; i++) {
      if (record.id === tableData[i].id) {
        index = i;
        break;
      }
    }
    copyTable.splice(index, 1, newData);
    setTableData(copyTable);
  };
  // 编辑行
  const editRow = (row: any, status: boolean = true) => {
    inputChange(row, 'isEditing', status);
  };

  const addRow = () => {
    const newLine = {
      id: 'add' + Date.now(),
      isEditing: true,
      carTypeDesc: '固定场车牌',
      mileageFeeValue: 0,
      rentalFeeValue: 0,
      calcRuleDesc: '',
      plateNumber: '',
    };
    const copy = [newLine, ...tableData];
    setTableData(copy);
    setTotal(copy.length);
  };

  const handleSelect=(record:any)=>{
    setSelectItem(record)
    setFixedFeeModalVisible(true)
  }
  // 保存行
  const saveRow = (row: any) => {
    if (
      (!row.minValue && row.minValue != 0) ||
      (!row.maxValue && row.maxValue != 0) ||
      (!row.unitPrice && row.unitPrice != 0) ||
      (!row.fixedFee && row.fixedFee != 0)
    ) {
      message.warning('车牌号、尿素费、公里补贴费、租赁费、里程单价、吨位单价不能为空！');
      return;
    }
  };
  const columns = [
    {
      title: '车牌号',
      dataIndex: 'carCode',
      key: 'carCode',
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Select
            onChange={(value) => inputChange('carCode', value, record)}
            value={record.carCode}
          >
            <Option key="1" value="1">
              111
            </Option>
          </Select>
        );
      },
    },
    {
      title: (
        <>
          <span>尿素费</span>
          <br />
          <span>(元/KM)</span>
        </>
      ),
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => inputChange('fixedFee', value, record)}
            controls={false}
            min={0}
            precision={2}
            status={!record.fixedFee && record.fixedFee != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: (
        <>
          <span>公里补贴费</span>
          <br />
          <span>(元/KM)</span>
        </>
      ),
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => inputChange('fixedFee', value, record)}
            controls={false}
            min={0}
            precision={2}
            status={!record.fixedFee && record.fixedFee != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: (
        <>
          <span>租赁费</span>
          <br />
          <span>(包月)</span>
        </>
      ),
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => inputChange('fixedFee', value, record)}
            controls={false}
            min={0}
            precision={2}
            status={!record.fixedFee && record.fixedFee != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: (
        <>
          <span>里程单价</span>
          <br />
          <span>(元/KM)</span>
        </>
      ),
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => inputChange('fixedFee', value, record)}
            controls={false}
            min={0}
            precision={2}
            status={!record.fixedFee && record.fixedFee != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: (
        <>
          <span>吨位单价</span>
          <br />
          <span>(元/吨)</span>
        </>
      ),
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => inputChange('fixedFee', value, record)}
            controls={false}
            min={0}
            precision={2}
            status={!record.fixedFee && record.fixedFee != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Input
            placeholder="请输入200字以内汉字"
            value={text}
            onChange={(e) => inputChange('fixedFee', e.target.value, record)}
          />
        );
      },
    },
    {
      title: '操作人',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
    },
    {
      title: '修改时间',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 120,
      render: (_, record) => {
        return record.isEditing ? (
          <Space size={0}>
            <Button type="link" size="small" onClick={() => saveRow(record)}>
              保存
            </Button>
            <Button type="link" size="small" onClick={() => editRow(record, false)}>
              取消
            </Button>
          </Space>
        ) : (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
            <SearchOutlined
              onClick={() => {handleSelect(record)}}
              style={{ cursor: 'pointer' }}
            />
            <DeleteOutlined disabled style={{ marginLeft: '20px', cursor: 'no-drop' }} />
          </div>
        );
      },
    },
  ];
  const FixedFeeModalProps = {
    currentRow:selectItem,
    fixedFeeModalVisible,
    setFixedFeeModalVisible,
  };
  return (
  <>
      {fixedFeeModalVisible ? <FixedFeeModal {...FixedFeeModalProps} /> : ''}

    <Modal
      width={'80%'}
      title="指定车辆结算规则详情(物流公司对承运商结算车辆)"
      visible={allRuleVisible}
      onCancel={handleCancel}
      footer={null}
    >
      <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <Button type="primary" onClick={addRow}>
            新增一行
          </Button>
          <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
            *注意：此处新增或删除后，会对结算有影响，请注意！！！
          </span>
        </div>
        <div>
          <Search placeholder="输入车牌号查询" onSearch={handleSearch} enterButton="查询" />
        </div>
      </div>
      <Table
        columns={columns}
        loading={loading}
        bordered
        rowKey="id"
        dataSource={tableData}
        pagination={{
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          current: queryParams.pageNum,
          pageSize: queryParams.pageSize,
          showTotal: (total) => {
            return `共 ${total} 条`;
          },
          onChange: (page: number, pageSize: number) => {
            const obj = {
              pageNum: page,
              pageSize,
            };
            const params = {
              ...queryParams,
              ...obj,
            };
            setQueryParams(params);
            queryData(params);
          },
        }}
      />
    </Modal>
  </>
  );
}
