/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-18 16:00:52
 * @LastEditTime: 2024-06-14 16:20:50
 */
import { queryMesCarDiff, syncMesDataMultiThread } from '@/services/ColdLogistics';
import { Modal, DatePicker, message, Select, Row, Col, notification, Table, Button } from 'antd';
import React, { useState } from 'react';
import type { Moment } from 'moment';
import moment from 'moment';
import { updateMesCar } from '@/services/Basic';
const { RangePicker } = DatePicker;
type RangeValue = [Moment | null, Moment | null] | null;
export default function UpdateDataModal(props: any) {
  const { updateVisible, setUpdateVisible, carCodeList, querDataList } = props;
  const [params, setParams] = useState({
    date: [moment(), moment()],
    plateNumberList: [],
  });
  const [loading, setLoading] = useState(false);

  const [dates, setDates] = useState<RangeValue>(null);
  const [carTableVisible, setCarTableVisible] = useState(false);
  const [dataSource, setDataSource] = useState({ existCar: [], newCar: [] });
  const handleOk = () => {
    const { date, plateNumberList } = params;

    if (params.date && params.date.length) {
      setLoading(true);
      syncMesDataMultiThread({
        startTime: moment(date[0]).format('YYYY-MM-DD'),
        endTime: moment(date[1]).format('YYYY-MM-DD'),
        plateNumberList,
      }).then((res: any) => {
        if (res.code === 200) {
          message.success(res.msg);
          queryMesCarDiffList();
          setLoading(false);
        } else {
          message.error(res.msg || '同步数据失败');
          setLoading(false);
        }
      });
      // message.info('数据同步中，成功后会刷新列表，请勿重复操作');
    } else {
      setLoading(false);
      message.warn('请选择时间');
    }
  };
  const queryMesCarDiffList = () => {
    queryMesCarDiff().then((res: any) => {
      if (res.code === 200) {
        const existCar = res?.data?.existCar || [];
        const newCar = res?.data?.newCar || [];
        if (existCar.length || newCar.length) {
          setDataSource({
            newCar,
            existCar,
          });
          setCarTableVisible(true);
        }
      } else {
        querDataList();
      }
    });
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
  const carTableProps = {
    carTableVisible,
    setCarTableVisible,
    dataSource,
    querDataList,
    setUpdateVisible,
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
      okButtonProps={{
        loading: loading,
        disabled: loading,
      }}
    >
      {carTableVisible ? <CarTable {...carTableProps} /> : ''}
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
function CarTable(props: any) {
  const { carTableVisible, setCarTableVisible, dataSource, querDataList, setUpdateVisible } = props;
  const { existCar, newCar } = dataSource;
  const [loading, setLoading] = useState(false);
  const columns1 = [
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
    },
    {
      title: 'mes司机姓名',
      dataIndex: 'driverName',
      key: 'driverName',
    },
    {
      title: '物流司机姓名',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'mes手机号',
      dataIndex: 'telephone',
      key: 'telephone',
    },
    {
      title: '物流手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
  ];
  const columns2 = [
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
    },
    {
      title: '手机号',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
    },
    {
      title: '部门',
      dataIndex: 'deptName',
      key: 'deptName',
    },
    {
      title: '承运商',
      dataIndex: 'carrierName',
      key: 'carrierName',
    },
  ];
  const handleOk = () => {
    if (newCar.length) {
      setLoading(true);
      updateMesCar().then((res: any) => {
        if (res.code === 200) {
          message.success('同步成功');
          setLoading(false);
        } else {
          const data = res?.data?.msgList || [];
          notification.error({
            message: res.msg,
            description: (
              <>
                {data.map((item: string) => {
                  return <div>{item}</div>;
                })}
              </>
            ),
          });
          setLoading(false);

          setCarTableVisible(false);
          querDataList();
          setUpdateVisible(false);
        }
      });
    } else {
      querDataList();
      setCarTableVisible(false);
      setUpdateVisible(false);
    }
  };
  return (
    <Modal
      title="更新数据"
      visible={carTableVisible}
      width={1000}
      maskClosable={false}
      onCancel={() => {
        setCarTableVisible(false);
        setUpdateVisible(false);
      }}
      footer={
        <Button type="primary" onClick={handleOk} loading={loading} disabled={loading}>
          确定
        </Button>
      }
    >
      <div style={{ fontSize: 16, lineHeight: '30px' }}>存在差异数据({existCar.length})</div>
      <Table
        bordered
        dataSource={existCar}
        columns={columns1}
        pagination={false}
        scroll={{ y: 300 }}
      />
      <div style={{ fontSize: 16, lineHeight: '30px', marginTop: 10 }}>
        新增数据({newCar.length})
      </div>
      <Table
        bordered
        dataSource={newCar}
        columns={columns2}
        pagination={false}
        scroll={{ y: 200 }}
      />
    </Modal>
  );
}
