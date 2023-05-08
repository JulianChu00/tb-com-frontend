import React from 'react';
import { Row, Table, Col } from 'antd';
import styles from '../carrierStyle.less';
export default function BankTable(props:any) {
  let {carrierBanks} = props
  carrierBanks = carrierBanks || []
  console.log('carrierBanks......')
  console.log(JSON.stringify(carrierBanks))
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
