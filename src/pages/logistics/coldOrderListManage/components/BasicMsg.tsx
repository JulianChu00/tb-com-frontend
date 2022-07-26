/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 19:40:46
 * @LastEditTime: 2022-07-25 20:10:24
 */
import React from 'react'
import { Button, Col, Form, Input, Row, Select ,DatePicker} from 'antd';
import styles from '../dispatch.less'
export default function BasicMsg(props: any) {
    const [form] = Form.useForm();
    const onFinish = (values: any) => {
        console.log('Received values of form: ', values);
    };
    return (
        <Form
            form={form}
            onFinish={onFinish}
            className={styles.basicMsgWarp}
        >
            <Row>
                <Col span={6}>
                    <Form.Item
                        label="销售订单号"
                        rules={[{ required: true}]}>
                        <Input />
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="靠台时间"
                        rules={[{ required: true}]}>
                        <DatePicker />
                    </Form.Item>
                </Col>
                <Col span={12}>
                    <Form.Item
                        label="装货地点"
                        rules={[{ required: true}]}>
                        <Input />
                    </Form.Item>
                </Col>
            </Row>
        </Form>
    )
}
