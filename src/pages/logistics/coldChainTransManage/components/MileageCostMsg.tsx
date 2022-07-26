/*
 * @fileTile: 里程&费用信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 14:30:23
 * @LastEditTime: 2022-07-14 15:08:59
 */
import React from 'react'
import { Descriptions, Divider, Row, Col, Input } from 'antd';
import styles from '../coldTransportPageStyle.less'

export default function MileageCost() {
    return (
        <>
            <Divider dashed>里程&费用信息</Divider>
            <Row className={styles.mileWarp}>
                <Col span={12}>
                    <Descriptions title="里程信息" bordered column={2}>
                        <Descriptions.Item label="运输全程里程">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="重车车程">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="起点里程">
                            <Input />
                        </Descriptions.Item>
                        <Descriptions.Item label="装货结束里程">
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
