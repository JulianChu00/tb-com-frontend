import React, { useEffect, useState } from 'react';
import { Modal, Form, message, Button, Select, Input, Tag, AutoComplete } from 'antd';
import { carrierRegionalRelation, getCarrierListTotal, relationRegional } from '@/services/Basic';
import { getAllRegionList } from '@/services/Common';
import { OAurl } from '@/utils/common';
const { Option } = Select;
const { Search } = Input;
interface relationProps {
  addCarrierVisible: boolean;
  setAddCarrierVisible: (val: boolean) => void;
  refreshData: () => void;
  isAdmin: boolean;
  currentDeptList: any;
}
const RelationModal: React.FC<relationProps> = (props) => {
  const { addCarrierVisible, currentDeptList, refreshData, setAddCarrierVisible, isAdmin } = props;
  const [form] = Form.useForm();
  const currentDeptData = currentDeptList.map((it: { deptId: any }) => it.deptId);
  const [deptList, setDeptList] = useState([]); // 同上，为了最小改动，保留原来的数据定义
  const [options, setOptions] = useState([]); //承运商列表
  const [carrierList, setCarrierList] = useState([]); //承运商列表
  const [selectItem, setSelectItem] = useState<any>({}); //选择的承运商
  const [carrier, setCarrier] = useState(false); // 承运商是否存在
  const [boxShow, setBoxShow] = useState(false); // 关联大区或提示文案盒子是否展示

  // 查询所有承运商
  const queryCarrierList = () => {
    getCarrierListTotal({ pageNum: 1, pageSize: 99999 }).then((res) => {
      if (res.success) {
        const data = res.data.map((it: any) => {
          return {
            ...it,
            label: it.carrierName,
            value: it.carrierName,
          };
        });
        setCarrierList(data);
      } else {
        setCarrierList([]);
      }
    });
  };
  // 获取当前登录人对应角色大区列表
  const getDeptList = () => {
    getAllRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
  // 查询关联大区
  const initData = (select: any) => {
    const params = {
      pageNum: 1,
      pageSize: 999,
      delFlag: 0,
      carrierId: select.id,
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
          carrierName: select.carrierName,
          deptList: [...new Set(checkArr)],
        });
      }
    });
  };
  useEffect(() => {
    getDeptList();
    queryCarrierList();
  }, []);
  const handleCancel = () => {
    setAddCarrierVisible(false);
  };
  // 关联大区保存
  const onFinish = (values: any) => {
    const arr = deptList.filter((item: any) => {
      return values?.deptList?.find((prop: any) => {
        return prop == item.deptId;
      });
    });

    const params = {
      carrierIdList: [selectItem?.id],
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
      } else {
        message.error(res.msg || '关联失败');
      }
    });
  };
  // 删除单个关联大区tag
  const handleClose = (value: any) => {
    const dept = form.getFieldValue('deptList');
    const new_dept = dept.filter((it: any) => it !== value);
    form.setFieldsValue({
      deptList: new_dept,
    });
  };
  // 搜索承运商
  const onSearch = (text: string) => {
    const filterList = carrierList.filter((it: any) => it.carrierName.indexOf(text) > -1);
    setOptions(!text?.trim() ? [] : filterList);
    if (!filterList?.length) {
      setBoxShow(true);
      setCarrier(false);
    }
  };
  // 选择承运商
  const onSelect = (data: string) => {
    const item = carrierList.find((it: any) => it.carrierName === data) || {};
    initData(item);
    setSelectItem(item);
    setBoxShow(true);
    setCarrier(true);
  };
  return (
    <Modal
      title="新增承运商"
      width={550}
      destroyOnClose={true}
      visible={addCarrierVisible}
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
          <AutoComplete
            options={options}
            onSelect={onSelect}
            onChange={(data: string) => {
              if (!data?.trim()) {
                setOptions([]);
                setBoxShow(false);
              }
            }}
          >
            <Search
              placeholder="请输入公司名称"
              enterButton="搜索"
              allowClear={true}
              size="middle"
              onSearch={onSearch}
            />
          </AutoComplete>
        </Form.Item>
        {boxShow ? (
          <>
            <div style={{ display: carrier ? 'block' : 'none' }}>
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
                  tagRender={(prop) => {
                    return (
                      <Tag
                        onClose={() => {
                          handleClose(prop.value);
                        }}
                        closable={currentDeptData.includes(prop.value)}
                      >
                        {prop.label}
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
            </div>
            <div
              style={{
                display: carrier ? 'none' : 'block',
                color: 'red',
                textAlign: 'center',
              }}
            >
              <p>承运商不存在，需登录OA后点击新流程</p>
              <p>说明：新建流程-数据权限-SAP供应商主数据申请，</p>
              <p>产品类别选择【物流运输】，OA审批通过后承运商会自动从SAP同步至物流系统</p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              {carrier ? (
                <Button type="primary" htmlType="submit" style={{ marginRight: 5 }}>
                  确认
                </Button>
              ) : (
                <Button
                  type="primary"
                  style={{ marginRight: 5 }}
                  onClick={() => {
                    window.open(
                      'javascript:window.name;',
                      '<script>location.replace("' + OAurl + '")</script>',
                    );
                  }}
                >
                  跳转OA
                </Button>
              )}

              <Button onClick={handleCancel}>取消</Button>
            </div>
          </>
        ) : null}
      </Form>
    </Modal>
  );
};
export default RelationModal;
