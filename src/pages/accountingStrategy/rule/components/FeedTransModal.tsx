import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, message, Table, InputNumber, Popconfirm } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { deleteRowById, queryItemListForFarmByFeeCode, updateItemRule } from '@/services/Rules';
import { getAllFeedUnit, getAllFeedFarm } from '@/services/Logistics';
import type { ActionType } from '@ant-design/pro-components';
import { EditableProTable } from '@ant-design/pro-components';
import { cloneDeep, merge } from 'lodash';
import PaginationIndex from '@/pages/expense/components/PaginationIndex';
import { useModel } from 'umi';
import { getAllLevelLoadingFactory } from '@/services/Common';
interface modalProps {
  currentRow: object;
  feedTransModal: boolean;
  setFeedTransModal: (val: boolean) => void;
}
const FeedTransModalRulesModal: React.FC<modalProps> = (props) => {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  const { dept: { deptName } = {} } = currentUser;
  const actionRef = useRef<ActionType>();
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [totalData, setTotalData] = useState(0); //表格总数
  const [extraParams, setExtraParams] = useState({});
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
  const [allLoadingFarm, setAllLoadingFarm] = useState([]); // 所有装货场
  const [allUnloadingFarm, setAllUnloadingFarm] = useState([]); // 所有卸货场
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场下拉
  const { feedTransModal, setFeedTransModal, currentRow } = props;

  const columns = [
    {
      title: '装货场名称',
      dataIndex: 'loadingFactoryName',
      key: 'loadingFactoryCode',
      width: 220,
      align: 'center',
      ellipsis: true,
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        };
      },
      fieldProps: {
        options: allLoadingFarm,
        fieldNames: { label: 'factoryName', value: 'factoryCode' },
        showSearch: true,
        filterOption: (input: any, option: any) =>
          (option?.factoryName ?? '').toLowerCase().includes(input.toLowerCase()),
        onChange: (value, option) => {
          const { factoryCode, factoryName } = option || {};
          setExtraParams({
            ...extraParams,
            loadingFactoryCode: factoryCode,
            loadingFactoryName: factoryName,
          });
        },
      },
    },
    {
      title: '卸货场名称',
      dataIndex: 'unloadingFactoryName',
      key: 'unloadingFactoryCode',
      width: 160,
      ellipsis: true,
      align: 'center',
      valueType: 'select',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        };
      },
      fieldProps: {
        options: allUnloadingFarm,
        fieldNames: { label: 'departmentName', value: 'departmentCode' },
        showSearch: true,
        filterOption: (input: any, option: any) =>
          (option?.departmentName ?? '').toLowerCase().includes(input.toLowerCase()),
        onChange: (value, option) => {
          const { departmentCode, departmentName } = option || {};
          setExtraParams({
            ...extraParams,
            unloadingFactoryCode: departmentCode,
            unloadingFactoryName: departmentName,
          });
        },
      },
    },
    {
      title: '结算价格（元/吨）',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 140,
      ellipsis: true,
      align: 'center',
      formItemProps: () => {
        return {
          rules: [{ required: true, message: '此项为必填项' }],
        };
      },
      renderFormItem: ({ index }, { record }) => {
        const unitPrice = tableData[index]?.unitPrice ?? 'readonly';
        return unitPrice !== 'readonly' || record.id.toString().indexOf('add') > -1 ? (
          <InputNumber controls={false} precision={2} min={0} />
        ) : (
          <span>{record.unitPrice ?? '-'}</span>
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'calcDesc',
      key: 'calcDesc',
      align: 'center',
      ellipsis: true,
      fieldProps: {
        maxLength: 1000,
      },
      width: 220,
    },
    {
      title: '操作人',
      dataIndex: 'updateBy',
      key: 'updateBy',
      width: 120,
      align: 'center',
      ellipsis: true,
      readonly: '操作人',
      render: (text: any, record: any) => {
        return <span>{(record.updateBy || record.createBy) ?? '-'}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      width: 160,
      align: 'center',
      ellipsis: true,
      readonly: '修改时间',
      render: (text: any, record: any) => {
        return <span>{(record.updateTime || record.createTime) ?? '-'}</span>;
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      align: 'center',
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => {
        return (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            <EditOutlined
              style={{ cursor: 'pointer' }}
              onClick={() => {
                action?.startEditable?.(record.id);
              }}
            />
            <Popconfirm
              title="删除此行?"
              onConfirm={() => delRow(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <DeleteOutlined style={{ marginLeft: '20px', cursor: 'pointer' }} />
            </Popconfirm>
          </div>
        );
      },
    },
  ];

  // 获取所有装货场
  const getAllLoadingFarm = () => {
    getAllFeedFarm('').then((res: any) => {
      if (res.code == 200) {
        setAllLoadingFarm(res.data);
      }
    });
  };
  // 获取所有卸货场
  const getAllUnloadingFarm = () => {
    getAllFeedUnit({
      feedUnitName: '', // 可选
    }).then((res: any) => {
      if (res.code == 200) {
        setAllUnloadingFarm(res.data);
      }
    });
  };
  const handleCancel = () => {
    setFeedTransModal(false);
  };
  // 未开发提示
  const uncultivated = () => {
    message.warning('功能尚未开放');
  };
  // 查询详情
  const queryDetail = () => {
    setLoading(true);
    const { ruleCode, mileageFeeCode: feeCode } = currentRow;
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListForFarmByFeeCode(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setTableData(res.data);
        setTotalData(res.data.length);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };

  // 修改每行规则明细
  const UpdateItemRule = (rowData: any) => {
    setLoading(true);
    const isAdd = rowData.id.toString().indexOf('add') > -1;
    let params = {};
    merge(rowData, extraParams);
    if (isAdd) {
      params = { ...rowData, id: null };
    } else {
      params = rowData;
    }
    updateItemRule(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        queryDetail();
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  const delRow = (rowId: any) => {
    setLoading(true);
    deleteRowById({ id: rowId })
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        queryDetail();
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      console.log('res.data===============>', res.data);
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  useEffect(() => {
    getAllFactory();
    queryDetail();
    getAllLoadingFarm();
    getAllUnloadingFarm();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="里程运费结算规则详情（饲料运输）"
        visible={feedTransModal}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px' }}>
          <Button
            type="primary"
            onClick={() => {
              actionRef.current?.addEditRecord?.(
                {
                  id: Date.now() + 'add',
                  ruleCode: currentRow.ruleCode,
                  feeCode: currentRow.mileageFeeCode,
                  itemCategory: 4,
                  category: 1,
                  calcDesc: deptName,
                },
                { position: 'top' },
              );
            }}
          >
            新增一行
          </Button>
          <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
            *注意：此处新增或删除后，会对里程运费结算有影响，请注意！！！
          </span>
        </div>
        <EditableProTable
          style={{ width: '100%', overflow: 'auto' }}
          actionRef={actionRef}
          columns={columns}
          loading={loading}
          bordered
          rowKey="id"
          value={tableData}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
          }}
          recordCreatorProps={false}
          editable={{
            type: 'multiple',
            editableKeys,
            actionRender: (row, config, defaultDom) => [defaultDom.save, defaultDom.cancel],
            onSave: async (rowKey, data, row) => {
              UpdateItemRule(data);
            },
            onChange: setEditableRowKeys,
          }}
        />
        {/* <PaginationIndex
          total={totalData}
          pageSize={pageParams.pageSize}
          current={pageParams.pageNum}
          onChangePage={(page: number, pageSize: number) => {
            const pages = {
              pageNum: page,
              pageSize: pageSize,
            };
            handlePageParams(pages);
          }}
        /> */}
      </Modal>
    </>
  );
};
export default FeedTransModalRulesModal;
