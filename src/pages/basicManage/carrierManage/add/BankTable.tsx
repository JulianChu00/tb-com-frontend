import React from 'react';
import { Row, Table, Col } from 'antd';
import styles from '../carrierStyle.less';
export default function BankTable() {
  const columns = [
    {
      title: '银行代码',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '开户行',
      dataIndex: 'age',
      key: 'age',
    },
    {
      title: '供应商账户名称',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '供应商银行账户',
      dataIndex: 'aa',
      key: 'aa',
    },
  ];
  return (
    <>
      <Row className={styles.addFormTitle}>
        <Col span={24}>银行信息</Col>
      </Row>
      <Table columns={columns} dataSource={[]} style={{ marginBottom: 16 }} />
    </>
  );
}
