/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-26 14:01:50
 * @LastEditTime: 2023-04-26 14:06:02
 */
import React, { useState } from 'react';
import { Button, Form, Row, Col, Input, DatePicker, Select, Space } from 'antd';
import styles from './mapdetail.less';
const { RangePicker } = DatePicker;
const { Option } = Select;
export default function LeftPanle() {
  const [height, setHeight] = useState(280);
  const onFinish = () => {};
  const handleIsShowPanel = (val: number) => {
    setHeight(val);
  };

  return (
    <div className={styles.left_search} style={{ height: height }}>
      <div
        className={styles.panel_title}
        onClick={() => {
          handleIsShowPanel(280);
        }}
      >
        查询运输轨迹
      </div>
      <Form
        onFinish={onFinish}
        className={styles.panle_form}
        style={{ display: height == 24 ? 'none' : 'block' }}
      >
        <Row>
          <Col span={12}>
            <Form.Item name="note" label="车牌号" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="note" label="车牌颜色" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Form.Item name="note" label="行程时间" rules={[{ required: true }]}>
              <RangePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Form.Item name="note" label="始发地">
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="note" label="目的地">
              <Input />
            </Form.Item>
          </Col>
        </Row>
        <Row>
          <Col span={20}>
            <Form.Item name="note" label="停车时长">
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
