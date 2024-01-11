import { Button, Cascader, DatePicker, Empty, Form, message, Modal, Spin, Table, Tabs } from 'antd';
import type { DraggableData, DraggableEvent } from 'react-draggable';
import React, { useEffect, useRef, useState } from 'react';
import styles from './weekPlan.less';

import { getAllLevelLoadingFactory } from '@/services/Common';
import moment from 'moment';
import { getYearWeek } from '@/utils/utils';
import Draggable from 'react-draggable';
import { newFeedWeekPlan } from '@/services/Logistics';
import { isEmpty } from 'lodash';

interface ModalProps {
  weekPlanModal: boolean;
  setWeekPlanModal: (v: boolean) => void;
  defaultUnloadingFarm: any;
}
const WeekPlan: React.FC<ModalProps> = (prop: any) => {
  const [form] = Form.useForm();
  const { weekPlanModal, setWeekPlanModal, defaultUnloadingFarm } = prop;
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bounds, setBounds] = useState({ left: 0, top: 0, bottom: 0, right: 0 });
  const draggleRef = useRef<HTMLDivElement>(null);
  const [currentKey, setCurrentKey] = useState('1');
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState<any>([]);
  const [tableData, setTableData] = useState<any[]>([]); //表格列表
  const [unloadingFarmOption, setUnloadingFarmOption] = useState([]);

  const onStart = (_event: DraggableEvent, uiData: DraggableData) => {
    const { clientWidth, clientHeight } = window.document.documentElement;
    const targetRect = draggleRef.current?.getBoundingClientRect();
    if (!targetRect) {
      return;
    }
    setBounds({
      left: -targetRect.left + uiData.x,
      right: clientWidth - (targetRect.right - uiData.x),
      top: -targetRect.top + uiData.y,
      bottom: clientHeight - (targetRect.bottom - uiData.y),
    });
  };
  const handleCancel = () => {
    form.resetFields();
    setTableData([]);
    setWeekPlanModal(false);
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      if (res.code === 200) {
        setAllLevelLoadingFactory(res.data);
      } else {
        setAllLevelLoadingFactory([]);
      }
    });
  };
  const getWeekPlanList = (params: any) => {
    setLoading(true);
    newFeedWeekPlan(params)
      .then((res: any) => {
        if (res.status === 404) {
          message.error('饲料系统异常');
          return;
        }
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        if (isEmpty(res?.data || {})) {
          message.error('未查询到周计划');
          return;
        }
        const list = Object.entries(res.data || {})?.map((val) => {
          return [`${val[0]}(${params.planWeek?.split('-')[1]}周)`, val[1]];
        });
        const newTableData = tableData?.filter((val) => !list.some((it) => it[0] == val[0])) || [];
        const newData = [...list, ...newTableData];
        setTableData(newData);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const onFinish = (values: any) => {
    const { unloadingFarm: orgCode } = values;
    const week = getYearWeek(values.week.format('YYYY-MM-DD'), '-');
    const weekArr = week ? week.split('-') : [];
    const planWeek =
      Number(weekArr[1]) < 10 ? `${weekArr[0]}-0${weekArr[1]}` : `${weekArr[0]}-${weekArr[1]}`;

    const len = orgCode.length;
    const params = {
      planWeek,
      orgCode: len > 1 ? orgCode[1] : orgCode[0], // '2021052702'
      farmId: unloadingFarmOption[len - 1]?.farmerId || '',
    };
    getWeekPlanList(params);
  };

  useEffect(() => {
    getAllFactory();
  }, []);
  useEffect(() => {
    if (defaultUnloadingFarm?.length && weekPlanModal) {
      setUnloadingFarmOption(defaultUnloadingFarm);
      form.setFieldValue(
        'unloadingFarm',
        defaultUnloadingFarm?.map((val: any) => val.value),
      );
      const len = defaultUnloadingFarm.length;
      const params = {
        planWeek: getYearWeek(moment().startOf('week').format('YYYY-MM-DD'), '-'),
        orgCode: len > 1 ? defaultUnloadingFarm[1]?.value : defaultUnloadingFarm[0]?.value,
        farmId: defaultUnloadingFarm[len - 1]?.farmerId || '',
      };
      getWeekPlanList(params);
    }
  }, [defaultUnloadingFarm, weekPlanModal]);
  const getColumnsData = (itemData: any) => {
    const dataList = Object.values(itemData?.[1]) || [];
    const weekMap = {
      1: '星期一',
      2: '星期二',
      3: '星期三',
      4: '星期四',
      5: '星期五',
      6: '星期六',
      7: '星期日',
    };
    let newColumns = dataList?.[0]?.map((it: any, idx) => {
      return {
        title: () => {
          return (
            <>
              <span className={styles.columnsTitle}>{weekMap[idx + 1]}</span>
              <br />
              <span>{it.orderDate}</span>
            </>
          );
        },
        align: 'center',
        dataIndex: `${it.date}-fodderPlanNumber`,
        key: `${it.date}-fodderPlanNumber`,
        render: (text: string, record: any) => {
          const weekDateList = record[1];
          // // 根据日期找出当前列数据
          const currentData =
            weekDateList.find((item: any) => item.orderDate == it.orderDate) || {};

          return (
            <span key={idx} className={currentData.orderWeight > 0 ? styles.textDesc : ''}>
              {(currentData.orderWeight || 0).toFixed(2)}
            </span>
          );
        },
      };
    });
    const columns = [
      {
        title: () => {
          return (
            <>
              <span className={styles.columnsTitle}>要求到货时间</span>
              <br />
              <span>料号（kg）</span>
            </>
          );
        },
        dataIndex: 'fodderId',
        key: 'fodderId',
        align: 'center',
        render: (text: any, record: any) => {
          return <span>{record[0]}</span>;
        },
      },
      ...newColumns,
    ];
    return columns;
  };

  return (
    <>
      <Modal
        className={styles.mergeModal}
        zIndex={1049}
        maskStyle={{ zIndex: 1049 }}
        title={
          <div
            style={{
              width: '100%',
              cursor: 'move',
            }}
            onMouseOver={() => {
              if (disabled) {
                setDisabled(false);
              }
            }}
            onMouseOut={() => {
              setDisabled(true);
            }}
          >
            饲料周计划
          </div>
        }
        maskClosable={false}
        mask={true}
        visible={weekPlanModal}
        destroyOnClose={true}
        width={1200}
        footer={null}
        modalRender={(modal) => (
          <Draggable
            disabled={disabled}
            bounds={bounds}
            onStart={(event, uiData) => onStart(event, uiData)}
          >
            <div ref={draggleRef}>{modal}</div>
          </Draggable>
        )}
        onCancel={handleCancel}
      >
        <Form
          layout="inline"
          form={form}
          name="basic"
          size="middle"
          initialValues={{
            week: moment().startOf('week'),
          }}
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            label="选择周数"
            name="week"
            required
            rules={[{ required: true, message: '请选择周数' }]}
          >
            <DatePicker picker="week" />
          </Form.Item>

          <Form.Item
            label="卸货场"
            name="unloadingFarm"
            required
            rules={[{ required: true, message: '请选择卸货场' }]}
          >
            <Cascader
              options={allLevelLoadingFactory}
              style={{ minWidth: 280 }}
              placeholder="选择或模糊搜索"
              onChange={(value, option) => setUnloadingFarmOption(option)}
              showSearch
              changeOnSelect
            />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
            <Button type="primary" htmlType="submit">
              查询
            </Button>
          </Form.Item>
        </Form>
        <Spin tip="加载中..." spinning={loading}>
          {tableData.length ? (
            <Tabs
              activeKey={currentKey}
              onChange={(key) => {
                setCurrentKey(key);
              }}
            >
              {tableData.map((val, idx) => {
                return (
                  <Tabs.TabPane tab={val[0]} key={idx + 1}>
                    <Table
                      size="small"
                      dataSource={Object.entries(val?.[1] || {})}
                      rowKey={val[0]}
                      columns={getColumnsData(val)}
                      bordered
                      pagination={false}
                    />
                  </Tabs.TabPane>
                );
              })}
            </Tabs>
          ) : (
            <Empty style={{ marginTop: 80 }} />
          )}
        </Spin>
      </Modal>
    </>
  );
};

export default WeekPlan;
