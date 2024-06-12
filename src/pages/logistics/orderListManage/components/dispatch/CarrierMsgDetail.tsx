/*
 * @fileTile: 承运商信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 13:39:46
 * @LastEditTime: 2024-06-12 15:04:32
 */

import React, { useState } from 'react';
import { Table, Button, Modal, message } from 'antd';
import { queryCarByPlateNumber, updateCarInfoByTransportOrderNo } from '@/services/Logistics';
import { hasRole } from '@/utils/utils';
export default function CarrierMsg(props: any) {
  const { detailInfo, getOrderDetail, from } = props;
  const dataSource = detailInfo.transportOrderVehicle||[];
  const [carInfoShow, setCarInfoShow] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [carInfo, setCarInfo] = useState({});
  const [carLoading, setCarLoading] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const queryCar = () => {
    setCarLoading(true);
    queryCarByPlateNumber({ plateNumber: dataSource?.[0]?.carNo })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setCarInfo(res.data || {});
        setCarInfoShow(true);
        setIsUpdate(true);
      })
      .finally(() => setCarLoading(false));
  };
  const columns = [
    {
      title: (
        <div>
          <span style={{ marginRight: 10 }}>车牌号</span>
          {/* 食品运输单不支持更新信息 */}
          {isUpdate || from === 'coldDetail' ? null : (
            <Button size="small" loading={carLoading} disabled={hasRole('zcnq')} onClick={queryCar}>
              更新信息
            </Button>
          )}
        </div>
      ),
      dataIndex: 'carNo',
      key: 'carNo',
    },
    {
      title: '承运商',
      dataIndex: 'carrierName',
      key: 'carrierName',
    },
    {
      title: '管理公司',
      dataIndex: 'manageCompanyDesc',
      key: 'manageCompanyDesc',
    },
    // {
    //   title: '车辆类型',
    //   dataIndex: 'carTypeDesc',
    //   key: 'carTypeDesc',
    // },
    {
      title: '驾驶员-联系方式',
      dataIndex: 'driverName',
      key: 'driverName',
      render: (text: any, record: any) => {
        const { driverName, telephone } = record;
        return (
          <span>
            {driverName}-{telephone}
          </span>
        );
      },
    },
    {
      title: '车辆用途',
      dataIndex: 'carSubAttributeDesc',
      key: 'carSubAttributeDesc',
    },
    {
      title: '车辆属性',
      dataIndex: 'carAttributeDesc',
      key: 'carAttributeDesc',
    },
    {
      title: '车辆类型',
      dataIndex: 'carTypeDesc',
      key: 'carTypeDesc',
    },
    // {
    //   title: '运输单',
    //   dataIndex: 'transportOrderNo',
    //   key: 'transportOrderNo',
    // },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      render: (text: any, record: any) => {
        return (
          <>
            <span style={{ color: 'rgb(48, 148, 252)', marginRight: '10px' }}>
              {record.specialSwitch == 1 ? '开物给邦尼使用' : ''}
            </span>
            <span>{text}</span>
          </>
        );
      },
    },
  ];
  const updateCar = () => {
    setConfirmLoading(true);
    updateCarInfoByTransportOrderNo({ transportOrderNo: dataSource?.[0]?.transportOrderNo })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('更新成功');
        setCarInfoShow(false);
        setIsUpdate(false);
        getOrderDetail?.();
      })
      .finally(() => setConfirmLoading(false));
  };
  return (
    <>
      <Table
        dataSource={dataSource}
        rowKey="id"
        columns={columns}
        pagination={false}
        size="small"
        bordered
      />
      <Modal
        title="确认更新信息"
        // width={1400}
        centered
        mask={true}
        visible={carInfoShow}
        onOk={updateCar}
        confirmLoading={confirmLoading}
        onCancel={() => {
          setCarInfoShow(false);
          setIsUpdate(false);
        }}
      >
        <p>
          请确认是否更新车辆信息，当前最新信息（
          <span style={{ color: carInfo.approvalStatus == '已审核' ? 'green' : 'red' }}>
            {carInfo.approvalStatus}
          </span>{' '}
          ）：
        </p>
        <p>管理公司：{carInfo.manageCompanyDesc}</p>
        <p>
          <span style={{ marginRight: 40 }}>车辆用途：{carInfo.carSubAttributeDesc}</span>
          <span>车辆类型：{carInfo.carTypeDesc}</span>
        </p>
        <p>车辆属性：{carInfo.carAttributeDesc}</p>
        <p style={{ color: 'red' }}>
          *确认后，审批中或未变动的信息不会变化，需要审批通过才会将最新的信息更新到单据中，如已结算需要重新结算！！
        </p>
      </Modal>
    </>
  );
}
