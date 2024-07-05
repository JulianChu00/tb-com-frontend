import React, { useState } from 'react';
import styles from './index.less';
import CustomIcon from '@/utils/CustomIcon';
import classNames from 'classnames';
import { IMAGE_PATH } from '@/utils/common';
const carTagList = [
  {
    label: '全部',
    value: '1',
  },
  {
    label: '猪只车',
    value: '2',
    icon: 'icon-icon04_zzc',
  },
  {
    label: '饲料车',
    value: '3',
    icon: 'icon-icon05_slc',
  },
  {
    label: '冷链车',
    value: '4',
    icon: 'icon-icon_ll',
  },
];
const pigTypeList = [
  {
    label: '仔猪',
    value: '1',
  },
  {
    label: '种猪',
    value: '2',
  },
  {
    label: '肥猪',
    value: '3',
  },
  {
    label: '风味猪',
    value: '4',
  },
];
// 饲料类型
const feedTypeList = [
  {
    label: '母猪场',
    value: '1',
  },
  {
    label: '育肥场',
    value: '2',
  },
  {
    label: '服务部',
    value: '3',
  },
];
export default function CarFilterTag(props: any) {
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  const rolesList = currentUser.roles || [];
  // 是否冷链角色
  const coldChainRoles = ['SPLLDDJSLQ', 'SFWDGLY', 'SPLLDDJSXY'];
  const systemAdmin = ['admin'];
  // 判断rolesList中是否有roleKey等于coldChainRoles中的元素
  const isColdChain = rolesList.some((item) => coldChainRoles.includes(item.roleKey));
  const isAdmin = rolesList.some((item) => systemAdmin.includes(item.roleKey));
  const carTagList = [
    {
      label: '全部',
      value: '1',
      show: true,
    },
    {
      label: '猪只车',
      value: '2',
      show: true,
      icon: 'icon-icon04_zzc',
      // show: !isColdChain || isAdmin,
    },
    {
      label: '饲料车',
      value: '3',
      show: true,
      icon: 'icon-icon05_slc',
      // show: !isColdChain || isAdmin,
    },
    {
      label: '冷链车',
      value: '4',
      show: true,
      icon: 'icon-icon_ll',
      // show: isColdChain || isAdmin,
    },
  ];
  const { handleFilterCarList, isAmapVisible } = props;
  const [activeKey, setActiveKey] = useState('1');
  const [activePig, setActivePig] = useState('');
  const [showPigList, setShowPigList] = useState(false);
  const handleClick = (item: any) => {
    setActivePig(item.value);
    handleFilterCarList(item.label, 'goods_type');
  };
  const handleSelect = (item: any) => {
    setActiveKey(item.value);
    handleFilterCarList(item.label, 'order_type');
  };
  const showBackground = (value: string) => {
    let url = '';
    if (isAmapVisible) {
      if (activePig === value) {
        url = `url(${IMAGE_PATH}/screen/icon_upAmap.png)`;
      } else {
        url = `url(${IMAGE_PATH}/screen/icon_downAmap.png)`;
      }
    } else {
      if (activePig === value) {
        url = `url(${IMAGE_PATH}/screen/icon_up.png)`;
      } else {
        url = `url(${IMAGE_PATH}/screen/icon_down.png)`;
      }
    }
    return url;
  };
  const showSubList = {
    '2': pigTypeList,
    '3': feedTypeList,
  };
  return (
    <div className={isAmapVisible ? styles.carFilterTagWarpAmap : styles.carFilterTagWarp}>
      <div>
        {carTagList.map((item) => {
          return (
            <div
              key={item.value}
              className={classNames({
                [styles.carTag]: true,
                [styles.carTagPig]: item.value === '2',
                [styles.carTagActive]: activeKey === item.value,
              })}
              onClick={() => {
                handleSelect(item);
              }}
              style={{ display: item.show ? 'flex' : 'none' }}
            >
              {item.value === '1' ? '' : <CustomIcon className={styles.carIcon} type={item.icon} />}
              {item.label}
            </div>
          );
        })}
      </div>
      <div
        className={styles.rightBox}
        style={{ display: ['2', '3'].includes(activeKey) ? 'block' : 'none' }}
      >
        {Array.isArray(showSubList[activeKey]) && showSubList[activeKey].length
          ? showSubList[activeKey].map((item, index) => {
              return (
                <div className={styles.shipCardItem} key={item.value}>
                  <div className={styles.shipCardItem}>
                    <div className={styles.cardItemPointWarp}>
                      <div
                        className={classNames({
                          [styles.cardItemPoint]: true,
                          [styles.cardItemPointActived]: activePig === item.value,
                        })}
                      ></div>
                    </div>
                    <div
                      className={styles.rightWarp}
                      onClick={() => {
                        handleClick(item);
                      }}
                      style={{
                        backgroundImage: showBackground(item.value),
                      }}
                    >
                      {item.label}
                    </div>
                  </div>
                  {showSubList[activeKey].length > 1 &&
                  index !== showSubList[activeKey].length - 1 ? (
                    <div
                      className={classNames({
                        [styles.divider]: true,
                        [styles.dividerEnd]: activePig === item.value,
                      })}
                    ></div>
                  ) : (
                    ''
                  )}
                </div>
              );
            })
          : ''}
      </div>
    </div>
  );
}
