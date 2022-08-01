/*
 * @fileTile: 冷链订单调度-基础信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 19:40:46
 * @LastEditTime: 2022-08-01 14:13:00
 */
import React from 'react'
import { Button, Divider, Col, Form, Input, Row, Select, DatePicker } from 'antd';
import { getFormatDate } from '@/utils/utils'
const { Option } = Select
export default function BasicMsg(props: any) {
    const { setBasicForm, orderInfo, updateOrderDetail } = props;
    const [form] = Form.useForm();
    setBasicForm(form)

    const onFinish = (values: any) => {
        // updateOrderDetail(values,'orderInfo')
    };
    const onValuesChange = (changedValues: any, allValues: any) => {
        const { abutmentTime, createTime, ...restValues } = allValues
        let newParams = {
            ...restValues,
            abutmentTime: getFormatDate(abutmentTime),
            createTime: getFormatDate(createTime),
        }
        updateOrderDetail(newParams, 'orderInfo')

    }
    return <>
        <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>基础信息</Divider>
        <Form
            labelCol={{
                span: 8,
            }}
            wrapperCol={{
                span: 16,
            }}
            labelAlign="right"
            labelWrap
            initialValues={{
                ...orderInfo,
            }}
            form={form}
            onFinish={onFinish}
            onValuesChange={onValuesChange}
            style={{ margin: '8px' }}
        >
            <Row>
                <Col span={6}>
                    <Form.Item
                        label="销售订单号"
                        name="salesOrderNo"

                    >
                        <Input disabled />
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="靠台时间"
                        name="abutmentTime"
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                    >
                        <DatePicker style={{ width: '100%' }} />
                    </Form.Item>
                </Col>

                <Col span={12}>
                    <Form.Item
                        label="装货地点"
                        name="loadingPlace"
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                        labelCol={
                            {
                                span: 4,
                                offset: 0
                            }
                        }
                        wrapperCol={{
                            span:20
                        }}

                    >
                        <Input />
                    </Form.Item>
                </Col>
            </Row>
            <Row>
                <Col span={6}>
                    <Form.Item
                        label="订单类型"
                        name="orderType"
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                    >
                        <Select style={{ width: '100%' }}>
                            <Option value='24'>24小时</Option>
                            <Option value='48'>48小时</Option>
                        </Select>
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="运费归属"
                        name="freightAttribution"
                        rules={[
                            {
                                required: true,
                            },
                        ]}

                    >
                        <Input maxLength={50} />
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="创建人"
                        name="createBy"

                    >
                        <Input disabled />
                    </Form.Item>
                </Col>
                <Col span={6}>
                    <Form.Item
                        label="创建时间"
                        name="createTime"

                    >
                        <DatePicker style={{ width: '100%' }} disabled />
                    </Form.Item>
                </Col>
            </Row>
            <Row>
                <Col span={6}>
                    <Form.Item
                        label="是否加急"
                        name="urgentStatus"
                        rules={[
                            {
                                required: true,
                            },
                        ]}
                    >
                        <Select>
                            <Option value='是'>是</Option>
                            <Option value='否'>否</Option>
                        </Select>
                    </Form.Item>
                </Col>
                <Col span={12} >
                    <Form.Item
                        label="备注说明"
                        name="remark"
                        labelCol={
                            {
                                span: 4,
                                offset: 0
                            }
                        }
                        wrapperCol={{
                            span:20
                        }}
                    >
                        <Input style={{ width: '100%' }} />
                    </Form.Item>
                </Col>
            </Row>
        </Form>
    </>
}
