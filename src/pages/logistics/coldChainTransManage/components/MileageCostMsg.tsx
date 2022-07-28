//里程&费用信息
import React from 'react'
import { Descriptions, Divider, Row, Col, Input } from 'antd';
import styles from '../coldTransportPageStyle.less';

interface MileageProps {
    detailInfo: object;
  }
const MileageCost: React.FC<MileageProps> = (props: any) => {
    const { detailInfo} = props;
    const orderInfo = detailInfo.orderInfo || {};
    return (
        <>
            <Divider dashed>里程&费用信息</Divider>
            <Row className={styles.mileWarp}>
                <Col span={12}>
                    <Descriptions title="里程信息" bordered column={2}>
                        <Descriptions.Item label="运输全程里程">
                            <Input value='12'/>
                        </Descriptions.Item>
                        <Descriptions.Item label="重车车程">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="靠台里程">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="卸货结束里程">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="备注信息" >
                            <Input />
                        </Descriptions.Item>
                    </Descriptions>
                </Col>
                <Col span={12}>
                    <Descriptions title="费用信息" bordered column={2}>
                        <Descriptions.Item label="过路费">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="洗消费">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="食宿费">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="核酸检测费">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="其他费用">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="备注信息" >
                            <Input />
                        </Descriptions.Item>
                    </Descriptions>
                </Col>
            </Row>
        </>
    )
}
MileageCost.defaultProps = {
    detailInfo: {},
  };
  
  export default MileageCost;