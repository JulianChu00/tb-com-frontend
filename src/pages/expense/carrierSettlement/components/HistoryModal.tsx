/*
 * @fileTile:节点信息弹窗-----查看原始数据弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-17 16:49:00
 * @LastEditTime: 2022-11-23 15:59:03
 */

import React, { useState } from 'react';
import { Tooltip, Modal } from 'antd';
import ProTable from '@ant-design/pro-table';
import styles from '../indexStyle.less';
import moment from 'moment';

import { carrierPigList } from '@/services/Expense';

const align = 'center';

interface PigHistoryProp {
  histroyData: any;
  historyModalVisible: boolean;
  setHistoryModalVisible: (val: boolean) => void;
}
const PigHistoryModal: React.FC<PigHistoryProp> = (props) => {
  const [loading, setLoading] = useState(false); //表格Loading
  const { histroyData, historyModalVisible, setHistoryModalVisible } = props;

  const handleCancel = () => {
    setHistoryModalVisible(false);
  };
  const columns = [
    {
      title: '承运商名称',
      dataIndex: 'carrierName',
      key: 'carrierName',
      width: 200,
      fixed: 'left',
      align: align,
      search: false,
    },

    {
      title: '结算单号',
      dataIndex: 'settleNo',
      key: 'settleNo',
      width: 200,
      fixed: 'left',
      search: false,
      align: align,
      render: (text: string, record: any) => {
        const { rentalFee } = record;
        //包月车是蓝色字体(包车费大于0)
        return <span style={{ color: rentalFee > 0 ? '#1890ff' : '' }}>{text}</span>;
      },
    },
    {
      title: '借贷项发票编码',
      dataIndex: 'debitCreditInvoiceCode',
      key: 'debitCreditInvoiceCode',
      align: align,
      width: 200,
      search: false,
    },
    {
      title: '运输单号',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      align: align,
      width: 200,
      search: false,
      render: (text: string, record: any) => {
        const { createTime } = record;
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>
                  订单时间：{createTime ? moment(createTime).format('YYYY-MM-DD HH:mm:ss') : ''}
                </div>
                <div>司机：</div>
                <div>装猪场：</div>
                <div>到达地：</div>
              </div>
            }
          >
            <span>{text}</span>
          </Tooltip>
        );
      },
    },
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 100,
      align: align,
      search: false,
    },
    {
      title: '运费归属',
      dataIndex: 'freightAttributionName',
      key: 'freightAttributionName',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '货物数据',
      align: align,
      search: false,
      children: [
        {
          title: '货物名称/类型 (货物重量(吨)/头数)',
          dataIndex: 'goodsName',
          key: 'goodsName',
          width: 200,
          align: align,
          search: false,
          render: (text: string, record: any) => {
            // 考虑多个货物情况 （换行展示）
            return (
              <Tooltip
                placement="top"
                title={
                  <div>
                    <span>死亡数：【1头】</span>
                    <span>缺少数：【1头】</span>
                    <div>备注说明:xxxxxx</div>
                  </div>
                }
              >
                <span>{text}</span>
              </Tooltip>
            );
          },
        },
      ],
    },
    {
      title: '结算里程（KM）',
      dataIndex: 'settlementMileage',
      key: 'settlementMileage',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '结算数据',
      align: align,
      search: false,

      children: [
        {
          title: '洗车费',
          dataIndex: 'carWashingFee',
          key: 'carWashingFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '餐饮费',
          dataIndex: 'cateringFee',
          key: 'cateringFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '住宿费',
          dataIndex: 'hotelExpense',
          key: 'hotelExpense',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '尿素费',
          dataIndex: 'ureaFee',
          key: 'ureaFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '其他费用',
          dataIndex: 'otherExpenses',
          key: 'otherExpenses',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '垫付过路费',
          dataIndex: 'tollInAdvance',
          key: 'tollInAdvance',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '垫付油费',
          dataIndex: 'fuelInAdvance',
          key: 'fuelInAdvance',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '扣款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '公里数补贴',
          dataIndex: 'subsidyFee',
          key: 'subsidyFee',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '包车费',
          dataIndex: 'rentalFee',
          key: 'rentalFee',
          width: 100,
          align: align,
          search: false,
        },
      ],
    },
    {
      title: '合计',
      dataIndex: 'total',
      key: 'total',
      width: 100,
      align: align,
      search: false,
    },
    {
      title: '结算时间',
      dataIndex: 'settleTime',
      key: 'settleTime',
      width: 200,
      align: align,
      valueType: 'dateTimeRange',
      search: false,

      render: (text: string, record: any) => {
        return (
          <span>
            {record.settleTime ? moment(record.settleTime).format('YYYY-MM-DD HH:mm:ss') : ''}
          </span>
        );
      },
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 100,
      align: align,
      search: false,
    },
  ];

  return (
    <Modal
      width={1200}
      title="历史数据"
      visible={historyModalVisible}
      onCancel={handleCancel}
      footer={null}
    >
      <ProTable
        className={styles.proTable}
        columns={columns}
        loading={loading}
        search={false}
        options={false}
        bordered
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        rowKey="id"
        dataSource={histroyData}
        pagination={false}
      />
    </Modal>
  );
};
export default PigHistoryModal;
