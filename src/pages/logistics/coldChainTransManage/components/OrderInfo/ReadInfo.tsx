//订单信息--上半部分
import React, { Fragment} from 'react';
import { getMomentDate } from '@/utils/utils';
import { Descriptions, Input, DatePicker,Select } from 'antd';
import styles from '../../coldTransportPageStyle.less';
const { Option } = Select;
interface ReadInfoProps {
  detailInfo: object;
}
const BasicMag: React.FC<ReadInfoProps> = (props: any) => {
  const { detailInfo} = props;
  const orderInfo = detailInfo.orderInfo || {};
  return (
    <Fragment>
      <div className={styles.basicMsgWarp}>
        <Descriptions title="" bordered column={4}>
          <Descriptions.Item label="销售订单号">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.orderNo}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="靠台时间">
            <DatePicker
              showTime
              disabled
              value={getMomentDate(orderInfo.loadingTime)}
              className={`${styles.inputItem} ${orderInfo.loadingTime ? '' : styles.error}`}
            />
          </Descriptions.Item>
          <Descriptions.Item label="装货地点">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.loadingPlace}
              className={`${styles.inputItem} ${
                orderInfo.loadingPlace && orderInfo.loadingPlace.trim() ? '' : styles.error
              }`}
            />
          </Descriptions.Item>
          <Descriptions.Item label="订单类型">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.orderType}
              className={`${styles.inputItem} ${
                orderInfo.orderType && orderInfo.orderType.trim() ? '' : styles.error
              }`}
            />
          </Descriptions.Item>
          <Descriptions.Item label="运费归属">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.freightAttribution}
              className={`${styles.inputItem} ${
                orderInfo.freightAttribution && orderInfo.freightAttribution.trim()
                  ? ''
                  : styles.error
              }`}
            />
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.createBy}
              className={`${styles.inputItem} ${orderInfo.createBy ? '' : styles.error}`}
              
            />
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            <DatePicker
              showTime
              disabled
              value={getMomentDate(orderInfo.createTime)}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="是否加急">
            <Select
              disabled
              value={orderInfo.urgentStatus}
              className={`${styles.inputItem} ${
                orderInfo.urgentStatus && orderInfo.urgentStatus.trim() ? '' : styles.error
              }`}
              allowClear
            >
              <Option value="2">是</Option>
              <Option value="1">否</Option>
            </Select>
          </Descriptions.Item>
          <Descriptions.Item label="备注说明 " span={3}>
            <Input
              disabled
              maxLength={1000}
              value={orderInfo.remark}
              className={styles.inputItem}
            />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </Fragment>
  );
};
BasicMag.defaultProps = {
  detailInfo: {},
};

export default BasicMag;
