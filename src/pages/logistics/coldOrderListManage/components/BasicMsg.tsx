/*
 * @fileTile: 冷链订单调度-基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-25 19:40:46
 * @LastEditTime: 2022-08-05 17:21:37
 */
import React, { useState, useEffect } from 'react';
import { Button, Divider, Col, Form, Input, Row, Select, DatePicker } from 'antd';
import { getFormatDate } from '@/utils/utils';

const { Option } = Select;
export default function BasicMsg(props: any) {
  const { setBasicForm, orderInfo, updateOrderDetail, editable } = props;
  const [form] = Form.useForm();
  setBasicForm(form);
  const [dictData, setDictData] = useState([]); //订单类型
  const [carModelList, setCarModelList] = useState([]); //车型类型
  const [dictSort, setDictSort] = useState(''); //车型索引
  const [carModeLoadlList, setCarModelLoadList] = useState([]); //车型对应载荷

  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_model_load_weight = [], sales_order_type = [], car_model = [] } = allDicts;
    setCarModelLoadList(car_model_load_weight); //车型对应载荷
    setDictData(sales_order_type); //订单类型
    setCarModelList(car_model); //车型类型
  };
  useEffect(() => {
    setDictSort(carModelList.find((val: any) => val.dictValue == orderInfo.carModel)?.dictSort);
  }, [carModelList, orderInfo]);
  useEffect(() => {
    getListByDict();
    form.validateFields();
  }, []);

  const onValuesChange = (changedValues: any, allValues: any) => {
    const { abutmentTime, createTime, planDeliveryTime, actualDeliveryTime, ...restValues } =
      allValues;
    let newParams = {
      ...orderInfo,
      ...restValues,
      dispatcher: orderInfo.dispatcher,
      abutmentTime: getFormatDate(abutmentTime),
      createTime: getFormatDate(createTime),
      actualDeliveryTime: getFormatDate(actualDeliveryTime),
      planDeliveryTime: getFormatDate(planDeliveryTime),
    };
    updateOrderDetail(newParams, 'orderInfo');
  };
  return (
    <>
      <Divider dashed style={{ fontSize: '20px', fontWeight: 'bold' }}>
        订单编号：{orderInfo?.orderNo}
      </Divider>
      <Form
        labelCol={{
          span: 10,
        }}
        wrapperCol={{
          span: 14,
        }}
        labelAlign="right"
        labelWrap
        initialValues={{
          ...orderInfo,
          dispatcher:
            (orderInfo.dispatcherName || '') +
            (orderInfo.dispatcherName && orderInfo.dispatcher ? '/' : '') +
            (orderInfo.dispatcher || ''),
        }}
        form={form}
        onValuesChange={onValuesChange}
        style={{ margin: '8px' }}
      >
        <Row>
          <Col span={5}>
            <Form.Item
              label="计划出厂"
              name="planDeliveryTime"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <DatePicker
                style={{ width: '100%' }}
                allowClear={false}
                showTime
                format="YYYY-MM-DD HH:mm"
                disabled={!editable}
              />
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item
              label="实际出厂"
              name="actualDeliveryTime"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <DatePicker
                style={{ width: '100%' }}
                allowClear={false}
                showTime
                format="YYYY-MM-DD HH:mm"
                disabled={!editable}
              />
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item
              label="车型"
              name="carModel"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select>
                {carModelList.map((it: any) => {
                  return (
                    <Option value={it.dictValue} key={it.dictValue}>
                      {it.dictLabel}
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>
          </Col>
          <Col span={9}>
            <Form.Item
              label="标准装载量"
              labelCol={{
                span: 6,
                offset: 0,
              }}
              wrapperCol={{
                span: 18,
              }}
            >
              <Input
                value={carModeLoadlList.find((val: any) => val.dictSort == dictSort)?.dictLabel}
                disabled={true}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={5}>
            <Form.Item
              label="靠台时间"
              name="abutmentTime"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <DatePicker
                style={{ width: '100%' }}
                allowClear={false}
                showTime
                format="YYYY-MM-DD HH:mm"
                disabled={!editable}
              />
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item
              label="订单类型"
              name="salesOrderType"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select style={{ width: '100%' }} disabled={!editable}>
                {dictData.map(({ dictValue, dictLabel }) => {
                  return (
                    <Option value={dictValue} key={dictValue}>
                      {dictLabel}
                    </Option>
                  );
                })}
              </Select>
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item
              label="运费归属"
              name="freightAttribution"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Input maxLength={50} disabled={!editable} />
            </Form.Item>
          </Col>
          <Col span={9}>
            <Form.Item
              label="装货地点"
              name="loadingPlace"
              rules={[
                {
                  required: true,
                },
              ]}
              labelCol={{
                span: 6,
                offset: 0,
              }}
              wrapperCol={{
                span: 18,
              }}
            >
              <Input disabled={!editable} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={5}>
            <Form.Item
              label="是否加急"
              name="urgentStatus"
              rules={[
                {
                  required: true,
                },
              ]}
            >
              <Select disabled={!editable}>
                <Option value="2">是</Option>
                <Option value="1">否</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item label="创建人" name="dispatcher">
              <Input disabled />
            </Form.Item>
          </Col>
          <Col span={5}>
            <Form.Item label="创建时间" name="createTime">
              <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD HH:mm:ss" disabled />
            </Form.Item>
          </Col>

          <Col span={9}>
            <Form.Item
              label="备注说明"
              name="remark"
              labelCol={{
                span: 6,
                offset: 0,
              }}
              wrapperCol={{
                span: 18,
              }}
            >
              <Input style={{ width: '100%' }} disabled={!editable} maxLength={1000} showCount />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </>
  );
}
