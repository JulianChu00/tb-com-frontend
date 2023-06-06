import { FormOutlined, MessageOutlined } from '@ant-design/icons';
import { Button, Input, message } from 'antd';
import styles from './dialog.less';
import { MAX_LENGTH } from '@/utils/common';
import { handleAbnormal } from '@/services/Logistics';
import { useState } from 'react';

interface abnormalModalProps {
  /** 数据源 */
  item: any;
  /** 是否禁用编辑 */
  disabled?: boolean;
}
const { TextArea } = Input;
const AbnormalItem: React.FC<abnormalModalProps> = ({ item, disabled }) => {
  const [textArea, setTextArea] = useState('');
  const [btnText, setBtnText] = useState('提交');
  const [isSubmit, setIsSubmit] = useState(false);
  const [loading, setLoading] = useState(false);
  // 点击运输单号 跳转运输单详情页
  const goToTransportOrderDetail = (orderNo: string) => {
    const url = `${location.origin}/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${orderNo}`;
    return url;
  };
  // 情况说明提交
  const handleSubmit = (cur: any) => {
    if (!textArea?.trim()) {
      message.error('请先填写情况说明');
      return;
    }
    setLoading(true);
    const params = {
      id: cur.id,
      remark: textArea,
    };
    handleAbnormal(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code != 200) {
          message.error(res.msg);
          return;
        }
        message.success('提交成功');
        setIsSubmit(true);
        setBtnText('已提交');
      })
      .catch((err) => {
        setLoading(false);
        setBtnText('提交');
        setIsSubmit(false);
        console.log(err);
        message.error(err.msg);
      });
  };
  return (
    <div className={styles.abnormalModal}>
      <div className={`${styles.lineInfo} ${styles.mb20}`}>
        <span>车牌号：{item.carNo}</span>
        <span>司机：{item.driverName}</span>
        <span>联系方式：{item.driverPhone}</span>
      </div>
      <div className={`${styles.abmormalInfo} ${styles.mb20}`}>
        <span>当前运输单【</span>
        <a
          href={goToTransportOrderDetail(item.currentTransportOrderNo)}
          target="_blank"
          rel="noreferrer"
        >
          {item.currentTransportOrderNo}
        </a>
        <span>
          】的{item.currentNodeName}里程{item.currentNodeMileage}KM与【
        </span>
        <a
          href={goToTransportOrderDetail(item.contrastTransportOrderNo)}
          target="_blank"
          rel="noreferrer"
        >
          {item.contrastTransportOrderNo}
        </a>
        <span>
          】的{item.contrastNodeName}里程{item.contrastNodeMileage}KM相差{item.diffMileage}KM
        </span>
      </div>
      {disabled ? null : (
        <div className={`${styles.flex} ${styles.mb20}`}>
          <span className={`${styles.mr20}`}>
            <FormOutlined />
            <span className={styles.ml10}>订单遗漏</span>
          </span>
          <Button
            type="primary"
            size="middle"
            onClick={() => {
              window.open(location.origin + '/#/logistics/order/list');
            }}
          >
            去补单
          </Button>
        </div>
      )}
      <div className={`${styles.flex} ${styles.mb20}`}>
        <span className={`${styles.mr20}`}>
          <MessageOutlined />
          <span className={styles.ml10}>情况说明</span>
        </span>
        <TextArea
          className={`${styles.textArea} ${styles.mr20}`}
          showCount
          allowClear={true}
          placeholder="如确实有异常情况，请填写说明"
          disabled={isSubmit || disabled}
          maxLength={MAX_LENGTH}
          defaultValue={item.remark}
          onChange={(e) => setTextArea(e.target.value)}
        />
        {disabled ? null : (
          <Button
            type="primary"
            size="middle"
            disabled={isSubmit}
            loading={loading}
            onClick={() => {
              handleSubmit(item);
            }}
          >
            {btnText}
          </Button>
        )}
      </div>
    </div>
  );
};
export default AbnormalItem;
