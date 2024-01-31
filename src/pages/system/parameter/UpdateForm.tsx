/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-17 16:14:57
 * @LastEditTime: 2024-01-23 11:27:29
 */
import React, { useEffect, useState } from 'react';
import { Modal, message, Select } from 'antd';
import { getAllRegionList } from '@/services/Common';
import { breedingRegionEdit } from '@/services/System';

export default function AddForm(props: any) {
  const { updateFormVisible, setUpdateFormVisible, refreshData, setEditItem, editItem } = props;
  const [deptList, setDeptList] = useState([]);
  const [selectRegion, setSelectRegion] = useState('');
  const getDeptList = () => {
    getAllRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
  useEffect(() => {
    getDeptList();
  }, []);
  const handleOk = () => {
    if (!selectRegion) {
      message.warning('请选择关联大区');
      return;
    }
    const currentRegion = deptList.find((it: any) => it.deptId == selectRegion);
    const params = {
      ...editItem,
      relRegionId: selectRegion,
      relRegionName: currentRegion.deptName,
    };
    breedingRegionEdit(params).then((res: any) => {
      if (res.code === 200) {
        handleCancel();
        refreshData();
      } else {
        message.error(res.msg || '关联失败');
      }
    });
  };

  const handleCancel = () => {
    setUpdateFormVisible(false);
  };
  const onChange = (value: string) => {
    setSelectRegion(value);
  };
  return (
    <Modal title="编辑关联信息" visible={updateFormVisible} onOk={handleOk} onCancel={handleCancel}>
      <div>
        <span>
          <i style={{ color: 'red' }}>*</i>关联大区：
        </span>
        <Select
          style={{ width: 300 }}
          showSearch
          placeholder="请选择大区"
          optionFilterProp="children"
          onChange={onChange}
          filterOption={(input, option) =>
            (option?.deptName ?? '').toLowerCase().includes(input.toLowerCase())
          }
          options={deptList}
          fieldNames={{
            label: 'deptName',
            value: 'deptId',
          }}
        />
        <div style={{ color: 'red', marginLeft: 115, display: selectRegion ? 'none' : 'block' }}>
          请选择关联大区
        </div>
      </div>
    </Modal>
  );
}
