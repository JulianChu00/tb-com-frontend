import { Button, Radio, Space, message } from 'antd';
import React, { useState } from 'react';
import ModalOA from './ModalOA';
import styles from './createOA.less';

interface OAProps {
  from?: string;
  bizType: string;
  confirm?: (v: string) => void;
  cancel?: () => void;
  selectedRows: any[];
  onRadioChange?: (v: string) => void;
  defaultRadioValue?: string;
  style?: React.CSSProperties | undefined;
  beforeSubmit?: () => void;
}

const App: React.FC<OAProps> = (props) => {
  const {
    from,
    confirm,
    cancel,
    selectedRows,
    onRadioChange,
    defaultRadioValue,
    style,
    bizType,
    beforeSubmit,
  } = props;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const validateRows = () => {
    if (!selectedRows?.length) {
      message.error('请至少勾选一条数据');
      return;
    }
    if (selectedRows.some((val: any) => !val.costCenterCode)) {
      message.error('【当前选择的结算数据中有没选择成本中心的】，无法完成创建');
      return;
    }
    if (selectedRows.some((val: any) => val.paymentFlag == '1')) {
      message.error('【当前选择的结算数据中有已经创建过付款申请单的】，无法完成创建');
      return;
    }
    if (from == 'regionCenter' && selectedRows.some((val: any) => val.stateCode != '7')) {
      message.error('【当前选择的结算数据中有未经过中心财务确认的】，无法完成创建');
      return;
    }
    setIsModalOpen(true);
  };
  const OAProps = {
    from,
    bizType,
    isModalOpen,
    setIsModalOpen,
    selectedRows,
    createOAOk: (val: string) => confirm?.(val),
    OACancel: () => {
      setIsModalOpen(false);
      cancel?.();
    },
    beforeSubmit,
  };
  return (
    <>
      {isModalOpen ? <ModalOA {...OAProps} /> : null}
      <Space size="middle" style={style}>
        <Button key="createOA" onClick={() => validateRows()}>
          创建付款申请单
        </Button>
        <Radio.Group
          onChange={(e) => {
            onRadioChange?.(e.target.value);
          }}
          defaultValue={defaultRadioValue}
        >
          <Radio value="">全部</Radio>
          <Radio value="0">未提交</Radio>
          <Radio value="1">已提交</Radio>
        </Radio.Group>
        {/* <span className={styles.remark}>*默认显示未提交创建付款申请的结算单</span> */}
      </Space>
    </>
  );
};

export default App;
