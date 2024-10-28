/*
 * @fileTile:
 * @Description: 盒子标题
 * @Autor: zsf
 * @Date: 2024-04-19 10:47:03
 * @LastEditTime: 2024-10-18 14:22:48
 */
import React, { useEffect, useState } from 'react';
import styles from './boxHeader.less';
import { IMAGE_PATH } from '@/utils/common';
import { Select, Tooltip } from 'antd';
import classNames from 'classnames';
import { currentDate, isFoodRole } from '../common';

import { getOwnRoleRegionList } from '@/services/Common';
import { MenuFoldOutlined, MenuUnfoldOutlined, RightCircleFilled } from '@ant-design/icons';
import CustomIcon from '@/utils/CustomIcon';
const { Option } = Select;
export default function BoxHeader(props: any) {
  const {
    queryData,
    sortType,
    setSortType, //班次
    currentDept,
    setCurrentDept, //承运商运力
    title,
    onClose,
    totalAlarmCount,
  } = props;
  const regionTitle = `大区汇总`;
  const Component = {
    异常告警: <AbnormalAction queryData={queryData} totalAlarmCount={totalAlarmCount} />,
    // '路线/班次跟踪': (
    //   <RouteAction queryData={queryData} setSortType={setSortType} sortType={sortType} />
    // ),

    车辆运行情况: <BoxCollapse title={title} onClose={onClose} />,
    // 实时运单数据: <BoxCollapse title={title} onClose={onClose} />,
    实时运单数据: <RealTime onClose={onClose} queryData={queryData} type="realtime" />,
    '路线/班次跟踪': <RealTime onClose={onClose} queryData={queryData} type="route" />,
    '物流可视化（各节点车辆数据）': <BoxCollapse title={title} onClose={onClose} />,
    运输成本: <TransportationCost onClose={onClose} queryData={queryData} />,
    签收完成情况: <SignAndAudit queryData={queryData} />,
    承运商初审完成情况: <SignAndAudit queryData={queryData} />,
  };
  return (
    <div className={styles.headerBoxWarp}>
      <div className={styles.boxIconWarp}></div>
      <div className={styles.boxTitle}>
        {title}
        {title === '运费总金额(元)' ? (
          <Tooltip title="当天创建的运单，根据货物或里程预估的结算金额（调度确认，不仅限于当天确认的）">
            <CustomIcon type="icon-a-lujing2" className={styles.remarkIcon} />
          </Tooltip>
        ) : (
          ''
        )}
      </div>
      {Component[title]}
    </div>
  );
}
// 异常告警操作
function AbnormalAction(props: any) {
  const { queryData, totalAlarmCount } = props;
  const handleClick = () => {
    queryData();
  };

  return (
    <div className={styles.abnormalText}>
      <div className={styles.abnormalImg}>
        <img src={`${IMAGE_PATH}/screen/warn.png`} />
      </div>
      <span className={styles.abnormalAddText}>
        新增<span className={styles.abnormalNum}>{totalAlarmCount || 0}</span>条异常告警
      </span>
      <div>
        <RightCircleFilled className={styles.abnormalAddIcon} onClick={handleClick} />
      </div>
    </div>
  );
}
// 路线/班次跟踪操作
function RouteAction(props: any) {
  const { setSortType, sortType, queryData } = props;
  const handleClick = (type: string) => {
    setSortType(type);
    queryData(type);
  };
  return (
    <>
      <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: sortType === 'vehicleCount',
        })}
        onClick={() => {
          handleClick('vehicleCount');
        }}
      >
        按车次
      </div>
      {/* <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: sortType === 'weight',
        })}
        onClick={() => {
          handleClick('weight');
        }}
      >
        按货量
      </div> */}
    </>
  );
}
// 承运商运力情况操作
function CarrierAction(props: any) {
  const { currentDept, setCurrentDept, queryData, title } = props;
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  useEffect(() => {
    getUserRegionList();
  }, []);
  // 切换部门
  const handleChange = (value: string) => {
    setCurrentDept(value);
    if (title === '大区汇总') {
      const currentDept = deptList.find((it) => it.deptId === value);
      queryData(currentDept?.deptName || '全部');
    } else {
      queryData(value || '全部');
    }
  };
  return (
    <div className={styles.carrierSelect} id="carrierSelect">
      <Select
        style={{ width: '100%' }}
        allowClear={true}
        value={currentDept}
        onChange={handleChange}
        getPopupContainer={() => document.getElementById('carrierSelect')} //不然全屏模式下打不开
      >
        {Array.isArray(deptList)
          ? deptList.map((item: any) => {
              return (
                <Option key={item.deptId} value={item.deptId}>
                  {item.deptName}
                </Option>
              );
            })
          : ''}
      </Select>
    </div>
  );
}
// 定义一个收起组件
function BoxCollapse(props: any) {
  const { title, onClose } = props;

  return (
    <div
      className={classNames({
        [styles.collaspeIcon1]: title === '车辆运行情况',
        [styles.collaspeIcon2]: title === '实时运单数据',
        [styles.collaspeIcon3]: title === '物流可视化（各节点车辆数据）',
      })}
      onClick={onClose}
    >
      <MenuFoldOutlined />
    </div>
  );
}

// 实时数据
function RealTime(props: any) {
  const { queryData, onClose, type } = props;
  const [realTimeType, setRealTimeType] = useState('');
  const isColdChain = isFoodRole(); //是否食品角色
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  const rolesList = currentUser.roles || [];
  const adminRoles = ['admin']; //是否管理员
  const isAdmin = rolesList.some((item) => adminRoles.includes(item.roleKey));

  const handleClick = (type: string) => {
    if (type === realTimeType) {
      setRealTimeType('');
      queryData('');
      return;
    }
    setRealTimeType(type);
    queryData(type);
  };
  const typeList = [
    {
      label: '饲料',
      value: 'feed',
      isShow: !isColdChain || isAdmin,
    },
    {
      label: '猪只',
      value: 'pig',
      isShow: !isColdChain || isAdmin,
    },
    {
      label: '食品',
      value: 'food',
      isShow: isColdChain || isAdmin,
    },
  ];
  return (
    <div className={styles.typeTagWarp}>
      {typeList.map((item) => {
        return (
          <div
            className={classNames({
              [styles.typeTag]: true,
              [styles.typeTagSelect]: realTimeType === item.label,
            })}
            style={{ display: item.isShow ? 'block' : 'none' }}
            onClick={() => {
              handleClick(item.label);
            }}
          >
            {item.label}
          </div>
        );
      })}
      {type === 'route' ? (
        ''
      ) : (
        <div className={styles.collaspeIcon2} onClick={onClose}>
          <MenuFoldOutlined />
        </div>
      )}
    </div>
  );
}

// 运输成本
function TransportationCost(props: any) {
  const { queryData, onClose } = props;
  const [realTimeType, setRealTimeType] = useState('');
  const handleClick = (type: string) => {
    if (type === realTimeType) {
      setRealTimeType('');
      queryData('');
      return;
    }
    setRealTimeType(type);
    queryData(type);
  };

  return (
    <div>
      <div
        className={classNames({
          [styles.realTimeTag4]: true,
          [styles.realTimeSelect]: realTimeType === '吨均',
        })}
        onClick={() => {
          handleClick('吨均');
        }}
      >
        吨均
      </div>
      <div
        className={classNames({
          [styles.realTimeTag5]: true,
          [styles.realTimeSelect]: realTimeType === '头均',
        })}
        onClick={() => {
          handleClick('头均');
        }}
      >
        头均
      </div>
    </div>
  );
}
// 签收完成情况、承运商初审完成情况
function SignAndAudit(props: any) {
  const { queryData } = props;
  const [activeTab, setActiveTab] = useState('1');
  const dateTagList = [
    {
      value: '1',
      label: '近7天',
    },
    {
      value: '2',
      label: '近15天',
    },
  ];
  const handleClick = (value: string) => {
    setActiveTab(value);
    queryData(value);
  };
  return (
    <div className={styles.signAndAudit}>
      {dateTagList.map((it) => {
        return (
          <div
            onClick={() => {
              handleClick(it.value);
            }}
            className={
              activeTab === it.value ? styles.signAndAuditItemActive : styles.signAndAuditItem
            }
          >
            {it.label}
          </div>
        );
      })}
    </div>
  );
}
