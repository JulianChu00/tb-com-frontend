import { message, Modal } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import styles from './TransportMergeModal.less';
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import type { ProColumns, ProFormInstance } from '@ant-design/pro-components';
import { ProTable } from '@ant-design/pro-components';
import { getMergePreOrder, mergeOrder, tempAddForTransportOrder } from '@/services/Logistics';
import { randomString } from '@/utils/utils';
import moment from 'moment';
interface ModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (v: boolean) => void;
}
const TransportMergeModal: React.FC<ModalProps> = (prop: any) => {
  const { isModalOpen, setIsModalOpen, curRow, refreshData: refresh } = prop;
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [dataSource, setDatasource] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]); // 已选择的rowKeys
  const [selectedRows, setSelectedRows] = useState([]); // 已选择的rows
  const [confirmLoading, setConfirmLoading] = useState(false);

  // 刷新列表
  const refreshData = () => {
    const formParams = { ...formRef?.current?.getFieldsValue() };
    submit(formParams);
  };
  // 临时加单确认
  const handleOk = () => {
    setConfirmLoading(true);
    const params = {
      preOrderVOList: selectedRows,
      transportOrderNo: curRow.transportOrderNo,
    };
    tempAddForTransportOrder(params)
      .then((res: any) => {
        if (res.code != 200) {
          message.error(res.msg);
          return;
        }
        message.success('临时加单成功');
        setIsModalOpen(false);
        refresh();
      })
      .catch((err) => {
        message.error(err);
      })
      .finally(() => setConfirmLoading(false));
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  // 勾选表格数据后回调
  const handleRowSelect = (newSelectedRowKeys: React.Key[], newSelectedRows: any) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(newSelectedRows);
  };
  // 表格选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: handleRowSelect,
    fixed: true,
    getCheckboxProps: (record: any) => ({
      disabled: record.mergeStatus === 1,
      name: record.id,
    }),
  };
  // 查询待合并预订单列表
  const getList = (params: any) => {
    setLoading(true);
    getMergePreOrder(params)
      .then((res: any) => {
        if (res.code == 200) {
          res.data?.forEach((it: any, idx: any) => {
            it.sort = idx + 1;
            it.randomId = randomString(32);
          });
          setDatasource(res.data || []);
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => setLoading(false));
  };
  // 重置查询
  const reset = () => {
    setSelectedRowKeys([]);
    setSelectedRows([]);
    getList({
      mergeStatus: 1,
      searchTypeList: ['3'],
      loadingFarm: curRow.loadingFarm,
      unloadingFarm: curRow.unloadingFarm,
      startDate: moment().format('YYYY-MM-DD'),
      endDate: moment().add(2, 'days').format('YYYY-MM-DD'),
    });
  };
  // 待合并预订单查询
  const submit = (params: any) => {
    setSelectedRowKeys([]);
    setSelectedRows([]);
    const { dateRange, searchValue } = params;
    getList({
      startDate: dateRange?.[0],
      endDate: dateRange?.[1],
      searchValue,
      mergeStatus: 1,
      searchTypeList: ['3'],
      loadingFarm: curRow.loadingFarm,
      unloadingFarm: curRow.unloadingFarm,
    });
  };
  // 监听合并弹窗出现，调用接口
  useEffect(() => {
    if (isModalOpen) {
      setSelectedRowKeys([]);
      setSelectedRows([]);
      getList({
        mergeStatus: 1,
        loadingFarm: curRow.loadingFarm,
        unloadingFarm: curRow.unloadingFarm,
        searchTypeList: ['3'],
        startDate: moment().format('YYYY-MM-DD'),
        endDate: moment().add(2, 'days').format('YYYY-MM-DD'),
      });
    }
  }, [curRow.loadingFarm, curRow.unloadingFarm, isModalOpen]);
  const columns: ProColumns[] = [
    {
      title: '',
      key: 'dateRange',
      // width: 260,
      valueType: 'dateRange',
      hideInTable: true,
      fieldProps: {
        style: { width: 260 },
        placeholder: ['卸货开始日期', '卸货结束日期'],
      },
      initialValue: [moment().format('YYYY-MM-DD'), moment().add(2, 'days').format('YYYY-MM-DD')],
    },
    {
      title: '',
      key: 'searchValue',
      // width: 260,
      hideInTable: true,
      fieldProps: {
        style: { width: 260 },
        placeholder: '请输入货物信息搜索预订单',
      },
    },
    {
      title: (
        <span>
          {selectedRowKeys.length}/{dataSource.length}条
        </span>
      ),
      dataIndex: 'index',
      width: 80,
      search: false,
      render: (text, record, index) => {
        return <span>{index + 1}</span>;
      },
    },
    // {
    //   title: '装货日期',
    //   dataIndex: 'loadingDate',
    //   width: 160,
    //   search: false,
    //   ellipsis: true,
    // },
    {
      title: '卸货日期',
      dataIndex: 'unloadingDate',
      width: 100,
      search: false,
      render: (text: any, { unloadingDate }: any) => {
        return <span>{unloadingDate ? moment(unloadingDate).format('YYYY-MM-DD') : text}</span>;
      },
    },
    {
      title: '货物信息',
      dataIndex: 'goodsInfo',
      width: 140,
      search: false,
      render: (text, record) => {
        return <span>{`${record.goodsType}（${record.goodsAvgWeight}KG）`}</span>;
      },
    },
    {
      title: '装货场',
      dataIndex: 'loadingFarm',
      width: 140,
      search: false,
      ellipsis: true,
    },
    {
      title: '卸货场',
      dataIndex: 'unloadingFarm',
      width: 140,
      search: false,
      ellipsis: true,
    },
  ];
  return (
    <>
      <Modal
        className={styles.mergeModal}
        title="临时加单【对已经调度的运输单临时追加预订单中的货物】"
        visible={isModalOpen}
        destroyOnClose={true}
        width={1000}
        okButtonProps={{ disabled: !selectedRows?.length, loading: confirmLoading }}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <div>
          <ProTable
            columns={columns}
            formRef={formRef}
            rowKey="randomId"
            style={{
              border: '1px solid #eee',
              borderRadius: 4,
              overflow: 'hidden',
              margin: '4px 0',
            }}
            scroll={{ y: 300 }}
            loading={loading}
            pagination={false}
            rowSelection={rowSelection}
            dataSource={dataSource}
            tableAlertRender={false}
            options={false}
            onReset={reset}
            onSubmit={submit}
          />
          <p style={{ color: 'rgb(226, 23, 23)', marginTop: 10 }}>
            *仅支持选择未调度处理的预订单，装卸货场一致且期望卸货日期在3天内的，可以选择多个；
          </p>
          <p style={{ color: 'rgb(226, 23, 23)' }}>
            *选择的预订单货物进行追加，相同料号的不合并（防止通威处理异常）！！！
          </p>
        </div>
      </Modal>
    </>
  );
};

export default TransportMergeModal;
