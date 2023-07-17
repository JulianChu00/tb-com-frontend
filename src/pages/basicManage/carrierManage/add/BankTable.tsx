import React, { useEffect, useState } from 'react';
import { Row, Table, Col, Space, message } from 'antd';
import styles from '../carrierStyle.less';
import { CheckCircleFilled } from '@ant-design/icons';
import { updateCarrierBankCard } from '@/services/Basic';
import { handleFormat } from '@/utils/utils';
export default function BankTable(props: any) {
  const { carrierBanks } = props;
  const [bankList, setBankList] = useState([]);
  useEffect(() => {
    if (carrierBanks?.length) setBankList(carrierBanks);
  }, [carrierBanks]);
  const setDefault = (row: any) => {
    updateCarrierBankCard({ carrierBankId: row.id }).then((res: any) => {
      if (res.code == 200) {
        message.success('设置成功');
        const newBankList: any = bankList.map((val: any) => {
          return {
            ...val,
            isDefault: val.id == row.id,
          };
        });
        setBankList(newBankList);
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
      render: (text: any) => {
        return <span>{handleFormat(text, 'bankCard')}</span>;
      },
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
            <span className={styles.default} onClick={() => setDefault(record)}>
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
      <Table columns={columns} dataSource={bankList} style={{ marginBottom: 16 }} />
    </>
  );
}
