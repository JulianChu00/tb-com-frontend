/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-18 16:00:52
 * @LastEditTime: 2024-04-24 08:59:40
 */
import { syncMesDataMultiThread } from '@/services/ColdLogistics';
import { Modal, DatePicker, message, Select, Row, Col } from 'antd';
import React, { useState } from 'react';
import type { Moment } from 'moment';
import moment from 'moment';
const { RangePicker } = DatePicker;
type RangeValue = [Moment | null, Moment | null] | null;
export default function UpdateDataModal(props: any) {
  const { updateVisible, setUpdateVisible, carCodeList, querDataList } = props;
  const [params, setParams] = useState({
    date: [moment(), moment()],
    plateNumberList: [],
  });
  const [dates, setDates] = useState<RangeValue>(null);
  const handleOk = () => {
    const { date, plateNumberList } = params;

    if (params.date && params.date.length) {
      syncMesDataMultiThread({
        startTime: moment(date[0]).format('YYYY-MM-DD'),
        endTime: moment(date[1]).format('YYYY-MM-DD'),
        plateNumberList,
      }).then((res: any) => {
        if (res.code === 200) {
          message.success(res.msg);
          querDataList();
        } else {
          message.error(res.msg || '同步数据失败');
        }
      });
      message.info('数据同步中，成功后会刷新列表，请勿重复操作');
      setUpdateVisible(false);
    } else {
      message.warn('请选择时间');
    }
  };
  const handleChange = (value: any, name: string) => {
    setParams({
      ...params,
      [name]: value,
    });
  };
  const disabledDate = (current: Moment) => {
    if (!dates) {
      return false;
    }
    const tooLate = dates[0] && current.diff(dates[0], 'days') > 30;
    const tooEarly = dates[1] && dates[1].diff(current, 'days') > 30;
    return !!tooEarly || !!tooLate;
  };
  const onOpenChange = (open: boolean) => {
    if (open) {
      setDates([null, null]);
    } else {
      setDates(null);
    }
  };
  return (
    <Modal
      title="更新数据"
      destroyOnClose={true}
      centered={true}
      visible={updateVisible}
      onCancel={() => {
        setUpdateVisible(false);
      }}
      onOk={handleOk}
    >
      <Row>
        <Col span={4} style={{ textAlign: 'right' }}>
          <i style={{ color: 'red' }}>*</i>选择时间：
        </Col>
        <Col span={20}>
          <RangePicker
            value={params.date}
            onChange={(dates, dateString) => {
              handleChange(dates, 'date');
            }}
            onCalendarChange={(val) => setDates(val)}
            disabledDate={disabledDate}
            onOpenChange={onOpenChange}
            style={{ width: 300 }}
          />
        </Col>
      </Row>
      <Row style={{ marginTop: 10 }}>
        <Col span={4} style={{ textAlign: 'right' }}>
          选择车牌：
        </Col>
        <Col span={20}>
          <Select
            style={{ width: 300 }}
            onChange={(e) => {
              handleChange(e, 'plateNumberList');
            }}
            options={carCodeList}
            fieldNames={{
              label: 'plateNumber',
              value: 'plateNumber',
            }}
            mode="multiple"
          />
        </Col>
      </Row>
    </Modal>
  );
}
