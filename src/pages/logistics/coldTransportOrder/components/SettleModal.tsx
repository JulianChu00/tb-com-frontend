import { Button, Modal } from 'antd';
import React from 'react';
import styles from '../../orderListManage/dispatchStyle.less';
const mapList = {
  '大区-承运商结算单': {
    1: 'regionexpense/carrier/pig',
    2: 'regionexpense/carrier/feed',
  },
  '大区-中心结算单': {
    3: 'regionexpense/center/pig',
    4: 'regionexpense/center/feed',
  },
  承运商结算单: {
    1: 'expense/carrier/pig',
    2: 'expense/carrier/feed',
  },
  客户结算单: {
    3: 'expense/customer/pig',
    4: 'expense/customer/feed',
  },
};
export default function SettleModal(props: any) {
  const { settleModal, setSettleModal,settleList } = props;

  const toSettlePage = ({ remark, settleNo, settleTypeCode }: any) => {
    return `${location.origin}/#/${mapList[remark][settleTypeCode]}?from=transportDetail&settleNo=${settleNo}`;
  };
  return (
    <Modal
      title="查看结算单"
      className={styles.btn}
      destroyOnClose={true}
      centered={true}
      visible={settleModal}
      footer={[
        <Button
          key="close"
          size="large"
          style={{
            backgroundColor: 'rgb(153,153,153)',
            color: '#fff',
            minWidth: 200,
          }}
          onClick={() => {
            setSettleModal(false);
          }}
        >
          关闭
        </Button>,
      ]}
      onCancel={() => {
        setSettleModal(false);
      }}
    >
      {settleList.map((val: any) => {
        return (
          <p key={val.id}>
            {val.remark}金额：
            <span style={{ color: 'rgb(48, 148, 252)', fontWeight: 700 }}>{val.total}</span>
            &nbsp;元
          </p>
        );
      })}
      <p style={{ fontWeight: 600 }}>点击下面结算单号可查看详情：</p>
      {settleList.map(({ id, calcStatus, remark, settleNo, settleTypeCode }: any) => {
        return (
          <p key={id}>
            {remark}：
            <Button
              type="link"
              style={{ textDecoration: 'underline' }}
              danger={calcStatus !== '正常'}
              size="small"
              href={toSettlePage({ remark, settleNo, settleTypeCode })}
              target="_blank"
            >
              {settleNo}
              {calcStatus == '正常' ? '' : '（结算异常）'}
            </Button>
          </p>
        );
      })}
    </Modal>
  );
}
