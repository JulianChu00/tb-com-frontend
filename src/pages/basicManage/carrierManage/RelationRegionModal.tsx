/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-09-07 13:42:52
 * @LastEditTime: 2022-09-14 15:39:32
 */
import React, { useEffect, useState } from 'react';
import { Modal, Checkbox, message } from 'antd';
import styles from './carrierStyle.less';
import { carrierRegionalRelation, relationRegional } from '@/services/Basic';
export default function RelationRegionModal(props: any) {
  const {
    relationVisible,
    refreshData,
    currentDeptList,
    deptList,
    selectRowKey,
    setRelationVisible,
  } = props;
  const handleCancel = () => {
    setRelationVisible(false);
  };
  const [options, setOptions] = useState([]);
  const [checkValue, setCheckValue] = useState([]);
  const currentDeptData = currentDeptList.map((it) => it.deptId);

  const handleOk = () => {
    let arr = options.filter((item: any) => {
      return checkValue.find((prop) => {
        return prop == item.value;
      });
    });

    const params = {
      carrierIdList: selectRowKey,
      deptList: arr.map((it: any) => {
        return {
          id: it.value,
          label: it.label,
        };
      }),
    };

    relationRegional(params).then((res: any) => {
      if (res.code === 200) {
        message.success('关联成功！');
        handleCancel();
        refreshData();
      } else {
        message.error(res.mag || '关联失败');
      }
    });
  };
  useEffect(() => {
    const optionsData = deptList.map((item: any) => {
      return {
        label: item.deptName,
        value: item.deptId,
        disabled: !currentDeptData.includes(item.deptId),
      };
    });
    setOptions(optionsData);
    if (selectRowKey.length === 1) {
      const params = {
        pageNum: 1,
        pageSize: 999,
        delFlag: 0,
        carrierId: selectRowKey[0],
      };
      carrierRegionalRelation(params).then((res: any) => {
        if (res.code === 200) {
          const checkArr = res.rows.map((item) => Number(item.deptNo));
          setCheckValue(checkArr);
        }
      });
    }
  }, []);

  const handleChange = (checkedValues: any) => {
    setCheckValue(checkedValues);
  };
  return (
    <Modal
      width={800}
      title="关联大区"
      destroyOnClose={true}
      visible={relationVisible}
      onCancel={handleCancel}
      onOk={handleOk}
    >
      <div>请选择一个或多个承运商服务的大区</div>
      <div className={styles.relationModal}>
        <Checkbox.Group value={checkValue} options={options} onChange={handleChange} />
      </div>
      <div style={{ color: 'red' }}>
        *关联大区后只有对应的大区调度员才可以看到其服务范围的承运商和驾驶员
      </div>
    </Modal>
  );
}
