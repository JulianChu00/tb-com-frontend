import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, message, Table, InputNumber } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { queryItemListByFeeCode, updateItemRule } from '@/services/Rules';
import { getAllFeedUnit } from '@/services/Logistics';
import type { ActionType } from '@ant-design/pro-components';
import { EditableProTable } from '@ant-design/pro-components';
import { cloneDeep, merge } from 'lodash';
interface modalProps {
  currentRow: object;
  feedTransModal: boolean;
  setFeedTransModal: (val: boolean) => void;
}
const FeedTransModalRulesModal: React.FC<modalProps> = (props) => {
  const actionRef = useRef<ActionType>();
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [extraParams, setExtraParams] = useState({});
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
  const [allLoadingFarm, setAllLoadingFarm] = useState([]); // 所有装货场
  const { feedTransModal, setFeedTransModal, currentRow } = props;

  const columns = [
    {
      title: '装货场名称',
      dataIndex: 'loadingFactoryName',
      key: 'loadingFactoryName',
      width: 160,
      align: 'center',
      ellipsis: true,
      valueType: 'select',
      fieldProps: {
        options: allLoadingFarm,
        fieldNames: { label: 'departmentName', value: 'departmentCode' },
        showSearch: true,
        filterOption: (input: any, option: any) =>
          (option?.departmentName ?? '').toLowerCase().includes(input.toLowerCase()),
        onChange: (value, option) => {
          const { departmentCode, departmentName } = option;
          setExtraParams({
            ...extraParams,
            loadingFactoryCode: departmentCode,
            loadingFactoryName: departmentName,
          });
        },
      },
    },
    {
      title: '卸货场名称',
      dataIndex: 'unloadingFactoryName',
      key: 'unloadingFactoryName',
      width: 160,
      ellipsis: true,
      align: 'center',
      valueType: 'select',
      fieldProps: {
        options: allLoadingFarm,
        fieldNames: { label: 'departmentName', value: 'departmentCode' },
        showSearch: true,
        filterOption: (input: any, option: any) =>
          (option?.departmentName ?? '').toLowerCase().includes(input.toLowerCase()),
        onChange: (value, option) => {
          const { departmentCode, departmentName } = option;
          setExtraParams({
            ...extraParams,
            unloadingFactoryCode: departmentCode,
            unloadingFactoryName: departmentName,
          });
        },
      },
    },
    {
      title: '结算价格（元/KM）',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 140,
      ellipsis: true,
      align: 'center',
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
      // width: 160,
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
            <DeleteOutlined disabled style={{ marginLeft: '20px', cursor: 'no-drop' }} />
          </div>
        );
      },
    },
  ];

  // 获取所有养殖单元
  const getAllFarm = () => {
    getAllFeedUnit({
      feedUnitName: '', // 可选
    }).then((res: any) => {
      if (res.code == 200) {
        setAllLoadingFarm(res.data);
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
  // 修改每行规则明细
  const UpdateItemRule = (rowData: any) => {
    setLoading(true);
    if (rowData.id.toString().indexOf('add') > -1) {
      rowData.id = null;
      merge(rowData, extraParams);
    }
    updateItemRule(rowData)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const newTableData = cloneDeep(tableData);
        newTableData.splice(rowData.index, 1, rowData);
        setTableData(newTableData);
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 查询详情
  const queryDetail = () => {
    setLoading(true);
    const { ruleCode, mileageFeeCode: feeCode } = currentRow;
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListByFeeCode(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setTableData(res.data);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };

  useEffect(() => {
    queryDetail();
    getAllFarm();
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
          className={styles.proTable}
          actionRef={actionRef}
          columns={columns}
          loading={loading}
          bordered
          rowKey="id"
          value={tableData}
          pagination={false}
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
      </Modal>
    </>
  );
};
export default FeedTransModalRulesModal;
