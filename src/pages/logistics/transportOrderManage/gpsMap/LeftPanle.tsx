/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-26 14:01:50
 * @LastEditTime: 2023-05-06 16:09:03
 */
import React, { useState, useEffect } from 'react';
import { Button, Form, Row, Col, Input, DatePicker, Select, Space, Tooltip } from 'antd';
import { carColorOption, IMAGE_PATH } from '@/utils/common';
import styles from './mapdetail.less';
import moment from 'moment';
const { RangePicker } = DatePicker;

export default function LeftPanle(props: any) {
  const { queryParams, setQueryParams, queryMapDta } = props;
  const [form] = Form.useForm();

  const [height, setHeight] = useState(280);
  const onFinish = (values: any) => {
    console.log(values, 'vvvvv');
    setQueryParams(
      {
        ...queryParams,
        ...values,
      },
      (data: any) => {
        queryMapDta(data);
      },
    );
  };
  const handleIsShowPanel = (val: number) => {
    setHeight(val);
  };
  useEffect(() => {
    form.setFieldsValue({
      ...queryParams,
    });
  }, [queryParams.carNo]);

  return (
    <div className={styles.left_search} style={{ height: height }}>
      <div
        className={styles.panel_title}
        onClick={() => {
          handleIsShowPanel(280);
        }}
      >
        <img className={styles.search_img} src={`${IMAGE_PATH}/search.png`} />
        查询运输轨迹
      </div>
      <Form
        onFinish={onFinish}
        form={form}
        className={styles.panle_form}
        style={{ display: height == 24 ? 'none' : 'block' }}
      >
        <Row>
          <Col span={12}>
            <Form.Item name="carNo" label="车牌号" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="carColor" label="车牌颜色" rules={[{ required: true }]}>
              <Select options={carColorOption} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item
              name="travelTime"
              label={
                <span>
                  <Tooltip
                    title={
                      <>
                        <span>生猪运输：默认带入司机填写的起止点时间</span>
                        <br />
                        <span>饲料运输：默认带入司机填写的装卸货点时间</span>
                      </>
                    }
                  >
                    行程时间
                  </Tooltip>
                </span>
              }
              rules={[{ required: true }]}
            >
              <RangePicker style={{ width: '100%' }} format={'YYYY-MM-DD HH:mm:ss'} showTime/>
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item
              name="startPoint"
              label={
                <span>
                  <Tooltip
                    title={
                      <>
                        <span>生猪运输：默认带入司机填写的起点和终点</span>
                        <br />
                        <span>饲料运输：默认带入调度员填写的装卸货地点</span>
                      </>
                    }
                  >
                    始发地
                  </Tooltip>
                </span>
              }
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="endPoint" label="目的地">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={20}>
            <Form.Item name="parkMins" label="停车时长">
              <Select
                options={[
                  {
                    value: '5',
                    label: '5',
                  },
                  {
                    value: '10',
                    label: '10',
                  },
                  {
                    value: '15',
                    label: '15',
                  },
                  {
                    value: '20',
                    label: '20',
                  },
                ]}
              />
            </Form.Item>
          </Col>
          <Col span={2} className={styles.unit_col}>
            分钟
          </Col>
        </Row>
        <Form.Item className={styles.btnForm}>
          <Space>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
            <Button
              onClick={() => {
                handleIsShowPanel(24);
              }}
            >
              收起
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
}
