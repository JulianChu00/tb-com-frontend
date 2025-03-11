import { mergeSettleToPaymentKaiwuApi } from '@/services/Expense';
import { IMAGE_PATH } from '@/utils/common';
import { InfoCircleOutlined } from '@ant-design/icons';
import { Modal, Radio, Space, Image, message } from 'antd';
import React, { useState } from 'react';

interface OAProps {
  from?: string;
  isModalOpen: boolean;
  setIsModalOpen: (v: boolean) => void;
  createOAOk: (v: string) => void;
  refreshData: () => void;
  OACancel: () => void;
  selectedRows: any[];
  bizType: string;
  beforeSubmit?: () => void;
}

const App: React.FC<OAProps> = (props) => {
  const {
    from,
    bizType,
    isModalOpen,
    setIsModalOpen,
    refreshData,
    selectedRows,
    createOAOk,
    OACancel,
    beforeSubmit,
  } = props;
  const [ruleValue, setRuleValue] = useState('1');
  const [descOpen, setDescOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleOk = async () => {
    setLoading(true);
    let isContinue = true;
    if (beforeSubmit) {
      try {
        await beforeSubmit();
        isContinue = true;
      } catch (error) {
        isContinue = false;
      }
    }
    if (isContinue) {
      mergeSettleToPaymentKaiwuApi({
        mergeRule: ruleValue,
        settleInfoVOList: selectedRows,
        deptId: selectedRows?.[0]?.deptId,
        isJudgeNode: from === 'regionCenter',
        bizType: '饲料',
      }).then((res: any) => {
          if (res.code == 200) {
            message.success('创建付款申请单成功');
            setIsModalOpen(false);
            // createOAOk?.(ruleValue);
            refreshData()
          } else {
            message.error(res.msg || '创建付款申请单失败');
          }
        })
        .finally(() => setLoading(false));
    }
  };
  return (
    <>
      <Modal
        title="创建付款申请单"
        width={600}
        visible={isModalOpen}
        okButtonProps={{
          loading: loading,
          disabled: loading,
        }}
        onOk={handleOk}
        onCancel={OACancel}
      >
        <p>是否确认为以下选择的结算单生成结算申请？</p>
        <Space style={{ display: 'flex' }}>
          <Radio.Group
            size="small"
            onChange={(e) => setRuleValue(e.target.value)}
            value={ruleValue}
          >
            {/* {from == 'regionCenter' ? null : (
              <Radio value="1" style={{ color: 'red' }}>
                规则一：成本中心与承运商公司一致的结算单合并
              </Radio>
            )} */}
            <Radio value="1" style={{ color: 'red' }}>
              规则一：成本中心与承运商公司一致的结算单合并
            </Radio>
            {/* <Radio value="2" style={{ color: 'red' }}>
              规则二：成本中心与运费归属一致的结算单合并
            </Radio> */}
          </Radio.Group>
          <div
            style={{
              width: 120,
              marginLeft: 10,
            }}
          >
            <InfoCircleOutlined style={{ color: '#1890ff' }} />
            <a
              style={{ textDecoration: 'underline', marginLeft: 6 }}
              onClick={(e) => {
                e?.preventDefault();
                setDescOpen(true);
              }}
            >
              点击查看说明
            </a>
          </div>
        </Space>
      </Modal>
      {/* 成本中心提示说明弹窗 */}
      <Modal
        title="提示说明"
        width={700}
        visible={descOpen}
        footer={null}
        onCancel={() => setDescOpen(false)}
      >
        <p style={{ fontWeight: 600 }}>
          结算单生成付款申请单需要确认合并的规则， 大区-中心结算只有一个规则，示例如下：
        </p>
        <Image width={'100%'} src={`${IMAGE_PATH}/OA_setterment_before.png`} />
        <p style={{ fontWeight: 600, marginTop: 14 }}>合并后的付款申请数据：</p>
        <Image width={'100%'} src={`${IMAGE_PATH}/OA_setterment_after.png`} />
      </Modal>
    </>
  );
};

export default App;
