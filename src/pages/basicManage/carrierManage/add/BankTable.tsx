import React from 'react';
import { Row, Table, Col, Space, message } from 'antd';
import styles from '../carrierStyle.less';
import { CheckCircleFilled } from '@ant-design/icons';
import { updateCarrierBankCard } from '@/services/Basic';
export default function BankTable(props: any) {
  let { carrierBanks } = props;
  carrierBanks = carrierBanks || [];
  console.log('carrierBanks......');
  console.log(JSON.stringify(carrierBanks));
  const setDefault = (row: any) => {
    updateCarrierBankCard({ carrierBankId: row.bankCode }).then((res: any) => {
      if (res.code == 200) {
        message.success('设置成功');
      } else {
        message.error(res.msg || '设置失败');
      }
    });
  };
  const columns = [
    {
      title: '银行代码',
      dataIndex: 'bankCode',
      key: 'bankCode',
    },
    {
      title: '开户行',
      dataIndex: 'bankName',
      key: 'bankName',
    },
    {
      title: '供应商账户名称',
      dataIndex: 'accountName',
      key: 'accountName',
    },
    {
      title: '供应商银行账户',
      dataIndex: 'accountCode',
      key: 'accountCode',
    },
    {
      title: '操作',
      width: 120,
      dataIndex: '',
      key: '',
      render: (text: any, record: any) => {
        if (record.isDefault) {
          return (
            <Space>
              <CheckCircleFilled style={{ color: '#1890ff' }} />
              默认银行
            </Space>
          );
        } else {
          return (
            <span className={styles.default} onClick={setDefault}>
              设为默认
            </span>
          );
        }
      },
    },
  ];
  return (
    <>
      <Row className={styles.addFormTitle}>
        <Col span={24}>银行信息</Col>
      </Row>
      <Table columns={columns} dataSource={carrierBanks} style={{ marginBottom: 16 }} />
    </>
  );
}
