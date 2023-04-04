/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-09-08 09:00:15
 * @LastEditTime: 2023-04-04 13:59:15
 */
import React, { useEffect, useState } from 'react';
import { Modal, Form, message, Button, Select, Input, Tag } from 'antd';
import { carrierRegionalRelation, relationRegional } from '@/services/Basic';
import { getAllRegionList } from '@/services/Common';
const { Option } = Select;
interface relationProps {
  relationVisible: boolean;
  setRelationVisible: (val: boolean) => void;
  refreshData: () => void;
  onCancel: () => void;
  isAdmin: boolean;

  selectItem: any;
  currentDeptList: any;
}
const RelationModal: React.FC<relationProps> = (props) => {
  const {
    relationVisible,
    onCancel,
    currentDeptList,
    refreshData,
    setRelationVisible,
    selectItem,
    isAdmin,
  } = props;
  const [form] = Form.useForm();
  const currentDeptData = currentDeptList.map((it) => it.deptId);
  const [deptList, setDeptList] = useState([]); // 同上，为了最小改动，保留原来的数据定义

  useEffect(() => {
    initData();
    getDeptList();
  }, []);
  // 获取当前登录人对应角色大区列表
  const getDeptList = () => {
    getAllRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
  const initData = () => {
    const params = {
      pageNum: 1,
      pageSize: 999,
      delFlag: 0,
      carrierId: selectItem.id,
    };
    carrierRegionalRelation(params).then((res: any) => {
      if (res.code === 200) {
        let checkArr = [];
        const selectCheckArr = res.rows.length
          ? res.rows.map((item: any) => Number(item.deptNo))
          : [];

        // 管理员
        if (isAdmin) {
          checkArr = res.rows.length ? res.rows.map((item: any) => Number(item.deptNo)) : [];
        } else {
          // 调度员 展示已经选过的，带上当前大区的
          // checkArr = res.rows.length
          //   ? res.rows.map((item: any) => Number(item.deptNo))
          //   : currentDeptData;
          checkArr = [...selectCheckArr, ...currentDeptData];
        }
        form.setFieldsValue({
          carrierName: selectItem.carrierName,
          deptList: [...new Set(checkArr)],
        });
      }
    });
  };
  const handleCancel = () => {
    setRelationVisible(false);
  };
  const onFinish = (values: any) => {
    let arr = deptList.filter((item: any) => {
      return values.deptList.find((prop) => {
        return prop == item.deptId;
      });
    });

    const params = {
      carrierIdList: [selectItem.id],
      deptList: arr.map((it: any) => {
        return {
          id: it.deptId,
          label: it.deptName,
        };
      }),
    };
    relationRegional(params).then((res: any) => {
      if (res.code === 200) {
        message.success('关联成功！');
        handleCancel();
        refreshData();
        onCancel();
      } else {
        message.error(res.mag || '关联失败');
      }
    });
  };
  const handleClose = (value) => {
    const dept = form.getFieldValue('deptList');
    const new_dept = dept.filter((it) => it !== value);
    form.setFieldsValue({
      deptList: new_dept,
    });
  };

  return (
    <Modal
      title="关联大区"
      destroyOnClose={true}
      visible={relationVisible}
      onCancel={handleCancel}
      footer={null}
    >
      <Form labelAlign="right" labelWrap form={form} onFinish={onFinish}>
        <Form.Item
          label="公司名称"
          name="carrierName"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Input disabled />
        </Form.Item>
        <div style={{ color: 'red', margin: '8px 0' }}>
          *承运商已存在，无需新增，仅需补充关联服务的大区即可
        </div>
        <Form.Item
          label="关联大区"
          name="deptList"
          rules={[
            {
              required: true,
            },
          ]}
        >
          <Select
            mode="multiple"
            tagRender={(props) => {
              return (
                <Tag
                  onClose={() => {
                    handleClose(props.value);
                  }}
                  closable={currentDeptData.includes(props.value)}
                >
                  {props.label}
                </Tag>
              );
            }}
          >
            {deptList.map((it: any) => {
              return (
                <Option
                  value={it.deptId}
                  key={it.deptId}
                  disabled={!currentDeptData.includes(it.deptId)}
                >
                  {it.deptName}
                </Option>
              );
            })}
          </Select>
        </Form.Item>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Button type="primary" htmlType="submit" style={{ marginRight: 5 }}>
            确认
          </Button>
          <Button onClick={handleCancel}>取消</Button>
        </div>
      </Form>
    </Modal>
  );
};
export default RelationModal;
