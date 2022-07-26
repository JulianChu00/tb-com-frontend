/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 19:40:46
 * @LastEditTime: 2022-07-26 11:43:23
 */
import React from 'react'
import { Button, Divider, Col, Form, Input, Row, Select, DatePicker } from 'antd';
import styles from '../dispatch.less'
import type { FormInstance } from 'antd/es/form';
const {Option}=Select
export default function BasicMsg(props: any) {
    const {setBasicForm}=props;
    const [form] = Form.useForm();
    setBasicForm(form)
    const onFinish = (values: any) => {
        console.log('Received values of form: ', values);
    };
    return <>
        <Divider dashed>基础信息</Divider>
        <Form
            labelCol={{
                span: 8,
            }}
            wrapperCol={{
                span: 16,
            }}
            labelAlign="right"
            labelWrap

            form={form}
            onFinish={onFinish}
            style={{ margin: '8px' }}
        >
            <Row>
                <Col span={6}>
                    <Form.Item
                        label="销售订单号"
                        name="carrierName"
                        
                    >
                        <Input disabled/>
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="靠台时间"
                        name="legalPerson"
                        rules={[
                            {
                                required: true,
                            },
                        ]}

                    >
                        <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="装货地点"
                        name="legalPerson"
                        rules={[
                            {
                                required: true,
                            },
                        ]}

                    >
                        <Input />
                    </Form.Item>
                </Col>
            </Row>
            <Row>
                <Col span={6}>
                    <Form.Item
                        label="订单类型"
                        name="carrierName"
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                    >
                        <Select style={{width:'100%'}}>
                            <Option>24小时</Option>
                            <Option>48小时</Option>
                        </Select>
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="运费归属"
                        name="legalPerson"
                        rules={[
                            {
                                required: true,
                            },
                        ]}

                    >
                         <Select>
                            <Option>1111</Option>
                            <Option>22</Option>
                        </Select>
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="创建人"
                        name="legalPerson"
                        // rules={[
                        //     {
                        //         required: true,
                        //     },
                        // ]}

                    >
                        <Input disabled/>
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="创建时间"
                        name="legalPerson"
                        // rules={[
                        //     {
                        //         required: true,
                        //     },
                        // ]}

                    >
                        <DatePicker  style={{ width: '100%' }} disabled/>
                    </Form.Item>
                </Col>
            </Row>
            <Row>
                <Col span={6}>
                    <Form.Item
                        label="是否加急"
                        name="carrierName"
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                    >
                    <Select>
                            <Option>是</Option>
                            <Option>否</Option>
                        </Select>
                    </Form.Item>
                </Col>
                <Col span={6} >
                    <Form.Item
                        label="备注说明"
                        name="legalPerson"
                        rules={[
                            {
                                required: true,
                            },
                        ]}

                    >
                        <Input style={{ width: '100%' }} />
                    </Form.Item>
                </Col>
             
            </Row>

        </Form>

    </>

}
