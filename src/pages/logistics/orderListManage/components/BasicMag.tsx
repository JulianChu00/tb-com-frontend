/*
 * @fileTile: 调度信息-基础信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 10:41:31
 * @LastEditTime: 2022-07-14 11:21:38
 */
import React from 'react'
import { Divider, Descriptions, Input, DatePicker, InputNumber, Select } from 'antd';
import styles from '../dispatchStyle.less'
const { Option } = Select;
export default function BasicMag() {
    return (
        <>
            <Divider dashed>订单信息</Divider>
            <div className={styles.basicMsgWarp}>
                <Descriptions title="" bordered column={4}>
                    <Descriptions.Item label="订单编号">
                        <Input disabled className={styles.inputItem}/>
                    </Descriptions.Item>
                    <Descriptions.Item label="装货时间">
                        <DatePicker showTime className={styles.inputItem}/>
                    </Descriptions.Item>
                    <Descriptions.Item label="装货地点">
                        <Input className={styles.inputItem}/>
                    </Descriptions.Item>
                    <Descriptions.Item label="卸货地点">
                        <Input className={styles.inputItem}/>
                    </Descriptions.Item>
                    <Descriptions.Item label="用车数量">
                        <InputNumber className={styles.inputItem}/>
                    </Descriptions.Item>
                    <Descriptions.Item label="运费归属">
                        <Select defaultValue="lucy" className={styles.inputItem} allowClear>
                            <Option value="lucy">Lucy</Option>
                        </Select>
                    </Descriptions.Item>
                    <Descriptions.Item label="创建人">
                        <Input disabled className={styles.inputItem}/>

                    </Descriptions.Item>
                    <Descriptions.Item label="创建时间">
                        <DatePicker showTime disabled className={styles.inputItem}/>
                    </Descriptions.Item>
                    <Descriptions.Item label="是否加急">
                        <Select defaultValue="lucy" className={styles.inputItem} allowClear>
                            <Option value="lucy">Lucy</Option>
                        </Select>
                    </Descriptions.Item>
                    <Descriptions.Item label="备注说明 " span={3}>
                        <Input className={styles.inputItem}/>
                    </Descriptions.Item>
                </Descriptions>
            </div>
        </>
    )
}
