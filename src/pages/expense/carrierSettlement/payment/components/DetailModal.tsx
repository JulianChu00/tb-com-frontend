/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-11 14:49:42
 * @LastEditTime: 2023-07-17 11:30:30
 */
import { useState, useEffect } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import { Button, message, Modal } from 'antd';
import ProTable from '@ant-design/pro-table';
import { getSettleListById } from '@/services/Expense';
import {
  carrierPigColumns,
  carrierFeedColumns,
  customerPigColumns,
  customerFeedColumns,
} from './detailTableColumns';
// 数据状态
export const dataStatusList = {
  '0': '全部',
  1: '待提交',
  2: '已提交',
  3: '异常',
};

export default function Index(props: any) {
  const [loading, setLoading] = useState(false);
  const { detailModalVisible, setDetailModalVisible, selectedId } = props; //详情弹窗
  const [tableData, setTableData] = useState([]);
  const [settleTypeCode, setSettleTypeCode] = useState(1); //结算单类型
  const handleCancel = () => {
    setDetailModalVisible(false);
  };
  const queryData = () => {
    setLoading(true);
    getSettleListById({ id: selectedId })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setTableData(res.data);
        const firstData = res.data[0];
        setSettleTypeCode(firstData?.settleTypeCode || 1);
        setLoading(false);
      })
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    queryData();
  }, []);
  const columnsMap = {
    1: carrierPigColumns,
    2: carrierFeedColumns,
    3: customerPigColumns,
    4: customerFeedColumns,
  };
  return (
    <Modal
      title="查看详情"
      visible={detailModalVisible}
      onCancel={handleCancel}
      width="80%"
      footer={[
        <Button key="close" onClick={handleCancel}>
          关闭
        </Button>,
      ]}
    >
      <GridContent>
        <ProTable
          columns={columnsMap[settleTypeCode]}
          loading={loading}
          options={false}
          tableAlertRender={false}
          rowKey="id"
          postData={(item) => {
            setLoading(false);
            return item;
          }}
          dataSource={tableData}
          search={false}
          scroll={{ x: 1200 }}
          pagination={false}
        />
      </GridContent>
    </Modal>
  );
}
