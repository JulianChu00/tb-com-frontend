/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-12-19 08:53:26
 * @LastEditTime: 2023-12-19 09:17:36
 */
import React, { useEffect, useState } from 'react';
import { Modal, Form, Table, Input, Select, Button, message, Upload } from 'antd';
import { getCarList } from '@/services/Basic';
interface BindCarProps {
  visible: boolean;
  setVisible: (val: boolean) => void;
  refreshData: () => void;
}
const BindCar: React.FC<BindCarProps> = (props) => {
  const { visible, setVisible, refreshData } = props;
  const [dataSource, setDataSource] = useState([]);
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const [carAttributeOptions, setCarAttributeOptions] = useState([]); // 所有车辆属性，下拉

  const handleCancel = () => {
    setVisible(false);
  };
  const getAllCar = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setAllPlateNumber(res.data);
      }
    });
  };
  // 获取所需字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { car_attribute = [] } = allDicts;
    const new_car_attribute = car_attribute.map((it) => {
      return {
        ...it,
        dictValue: Number(it.dictValue),
      };
    });

    setCarAttributeOptions(new_car_attribute);
  };
  useEffect(() => {
    getAllCar();
    getListByDict();
  }, []);
  // 选择车牌
  const inputChange = (row: any, value: any, option?: any) => {};
  const columns = [
    {
      key: 'carNo',
      dataIndex: 'carNo',
      title: '车牌号',
      render: (text: any, record: any) => {
        return (
          <Select
            showSearch
            value={text}
            id="driverAndCarNo"
            placeholder="请选择"
            options={allPlateNumber}
            fieldNames={{ label: 'plateNumber', value: 'plateNumber' }}
            onChange={(value, option) => inputChange(record, value, option)}
            style={{ width: '100%' }}
            filterOption={(input, option) =>
              (option?.plateNumber ?? '').toLowerCase().includes(input.toLowerCase())
            }
            status={!record.carNo ? 'error' : ''}
          />
        );
      },
    },
    {
      key: 'manageCompanyDesc',
      dataIndex: 'manageCompanyDesc',
      title: '管理公司',
    },
    {
      key: 'driverName',
      dataIndex: 'driverName',
      title: '驾驶员-联系方式',
      render: (text: any, record: any) => {
        return (
          <Select
            showSearch
            style={{ width: 180 }}
            placeholder="请选择"
            options={record.currentCarDriverOptions}
            fieldNames={{ label: 'name&phone', value: 'driverId' }}
            value={record.driverId ? Number(record.driverId) : null}
            onChange={(...arg) => inputChange(record, arg)}
            filterOption={(input, option) => {
              return option?.['name&phone'].toLowerCase().includes(input.toLowerCase());
            }}
          />
        );
      },
    },
    {
      key: 'carSubAttributeDesc',
      dataIndex: 'carSubAttributeDesc',
      title: '车辆用途',
    },
    {
      key: 'carAttributeCode',
      dataIndex: 'carAttributeCode',
      title: '车辆属性',
      render: (text: any, record: any) => {
        return (
          <Select
            value={text}
            style={{ width: 150 }}
            placeholder="请选择"
            options={carAttributeOptions}
            fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
            onChange={(e, option) => inputChange(record, option)}
          />
        );
      },
    },
  ];
  return (
    <Modal
      width={800}
      forceRender //关联form
      title={
        <>
          绑定车辆【<span style={{ color: 'red' }}>为当前加油卡或ETC卡指定对应的车辆</span>】
        </>
      }
      footer={null}
      destroyOnClose={true}
      visible={visible}
      onCancel={handleCancel}
    >
      <Table dataSource={dataSource} columns={columns} />
    </Modal>
  );
};
export default BindCar;
