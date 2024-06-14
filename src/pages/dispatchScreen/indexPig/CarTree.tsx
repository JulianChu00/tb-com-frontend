/*
 * @fileTile:
 * @Description: 车辆运行情况
 * @Autor: zsf
 * @Date: 2024-06-13 08:56:50
 * @LastEditTime: 2024-06-14 15:00:54
 */
import React, { useState } from 'react';
import styles from './carTree.less';
import { MenuFoldOutlined, SearchOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import { Input, Tabs, Tree } from 'antd';
import BoxHeader from '../components/BoxHeader';
import CustomIcon from '@/utils/CustomIcon';
const { TreeNode } = Tree;

const tabList = [
  {
    label: '全部',
    value: '1',
  },
  {
    label: '待接单',
    value: '2',
  },
  {
    label: '待发车',
    value: '3',
  },
  {
    label: '运输中',
    value: '4',
  },
  {
    label: '已完成',
    value: '5',
  },
];
const treeData: any[] = [
  {
    title: '全部车辆',
    key: '0-0',
    children: [
      {
        title: '飞驰物流',
        number: 12,
        key: '0-0-0',
        children: [
          { title: '车辆1', key: '0-0-0-0' },
          { title: '车辆2', key: '0-0-0-1' },
          { title: '车辆3', key: '0-0-0-2' },
        ],
      },
      {
        title: '意鲜物流',
        number: 12,
        key: '0-0-1',
        children: [
          { title: '车辆4', key: '0-0-1-0' },
          { title: '车辆5', key: '0-0-1-1' },
          { title: '车辆6', key: '0-0-1-2' },
        ],
      },
      {
        title: '润鑫',
        number: 12,
        key: '0-0-2',
      },
    ],
  },
];

export default function CarTree(props: any) {
  const [typeActive, setTypeActive] = useState('1');
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>(['0-0-0', '0-0-1']);
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>(['0-0-0']);
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [autoExpandParent, setAutoExpandParent] = useState<boolean>(true);

  const onExpand = (expandedKeysValue: React.Key[]) => {
    console.log('onExpand', expandedKeysValue);
    // if not set autoExpandParent to false, if children expanded, parent can not collapse.
    // or, you can remove all expanded children keys.
    setExpandedKeys(expandedKeysValue);
    setAutoExpandParent(false);
  };

  const onCheck = (checkedKeysValue: React.Key[]) => {
    console.log('onCheck', checkedKeysValue);
    setCheckedKeys(checkedKeysValue);
  };

  const onSelect = (selectedKeysValue: React.Key[], info: any) => {
    console.log('onSelect', info);
    setSelectedKeys(selectedKeysValue);
  };
  //   切换数据类型
  const handleSelectType = (value: string) => {
    setTypeActive(value);
  };
  //   输入车牌号查询
  const handleSearchCar = (e: any) => console.log(e);
  const renderTreeNodes = (data: any) =>
    data.map((item: any) => {
      const isLeaf = !item.children || !item.children.length; //是否叶子节点
      if (isLeaf) {
        return (
          <TreeNode
            checkable={true}
            isLeaf={isLeaf}
            title={<div className={styles.treeNodeText}>{item.title}</div>}
            obj={item}
          ></TreeNode>
        );
      } else {
        return (
          <TreeNode
            checkable={true}
            isLeaf={isLeaf}
            title={
              <div className={styles.treeNodeText}>
                {item.title}({item.number})
              </div>
            }
            obj={item}
          >
            {renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
    });
  return (
    <div className={styles.carTreeWarp}>
      <BoxHeader title="车辆运行情况" />
      <div className={styles.searchWarp}>
        <Input
          placeholder="请输入车牌号查询"
          className={styles.searchInput}
          onChange={handleSearchCar}
        />
        <SearchOutlined className={styles.searchBtn} />
      </div>
      <div className={styles.tabHeader}>
        {tabList.map((item: any) => {
          return (
            <div
              key={item.value}
              onClick={() => {
                handleSelectType(item.value);
              }}
              className={classNames({
                [styles.tabItem]: true,
                [styles.tabItemSelect]: typeActive === item.value,
              })}
            >
              {item.label}
            </div>
          );
        })}
      </div>
      <div className={styles.carTagWarp}>
        <div className={styles.carTag1}>
          <div className={styles.tagIcon}>
            <CustomIcon type="icon-icon01_xingshi" />
          </div>
          <span>行驶中</span>
        </div>
        <div className={styles.carTag2}>
          <div  className={styles.tagIcon}>
            <CustomIcon type="icon-icon02_zanting" />
          </div>
          <span>已停车</span>
        </div>
        <div className={styles.carTag3}>
          <div  className={styles.tagIcon}>
            <CustomIcon type="icon-icon03_yujing" />
          </div>
          <span>车辆异常</span>
        </div>
      </div>
      <div className={styles.treeContent}>
        <Tree
          checkable
          onExpand={onExpand}
          expandedKeys={expandedKeys}
          autoExpandParent={autoExpandParent}
          onCheck={onCheck}
          checkedKeys={checkedKeys}
          onSelect={onSelect}
          selectedKeys={selectedKeys}
        >
          {renderTreeNodes(treeData)}
        </Tree>
      </div>
    </div>
  );
}
