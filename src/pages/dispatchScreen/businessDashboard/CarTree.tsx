/*
 * @fileTile:
 * @Description: 车辆运行情况
 * @Autor: zsf
 * @Date: 2024-06-13 08:56:50
 * @LastEditTime: 2024-07-22 10:13:11
 */
import React, { useState, useEffect } from 'react';
import styles from './carTree.less';
import { SearchOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import { Input, Space, Tabs, Tree, message } from 'antd';
import BoxHeader from '../components/BoxHeader';
import CustomIcon from '@/utils/CustomIcon';
import moment from 'moment';
import { Loading } from '@/components/Loading';
import { usePublish } from '@/utils/pubsubHook';

import { queryRouterPath } from '@/services/Common';
import { getWayBillMileageWeigh, getDrivingRoutePlanning } from '@/services/Screen';

const { TreeNode } = Tree;

const tabList = [
  {
    label: '全部',
    value: 'all',
  },
  {
    label: '待接单',
    value: '1',
  },
  {
    label: '待发车',
    value: '2',
  },
  {
    label: '运输中',
    value: '3',
  },
  {
    label: '已完成',
    value: '4',
  },
];
const statusColor = {
  '1': '#FFC014',
  '2': '#00F6FF',
  '3': '#00FF55',
  '4': '#00A6FF',
};

export default function CarTree(props: any) {
  const publish = usePublish();

  const { onCloseLeft, isShowLeft, setShowTop, treeData, queryCarrierCarStatistics, treeLoading } =
    props;
  const [typeActive, setTypeActive] = useState('all');
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>(['all']);
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([]);
  const [autoExpandParent, setAutoExpandParent] = useState<boolean>(true);
  const [searchValue, setSearchValue] = useState('');
  const onExpand = (expandedKeysValue: React.Key[], { expanded, node }) => {
    // if not set autoExpandParent to false, if children expanded, parent can not collapse.
    // or, you can remove all expanded children keys.
    setExpandedKeys(expandedKeysValue);
    setAutoExpandParent(false);
  };
  const onCheck = (checkedKeysValue: React.Key[], { node }) => {
    // 获取checkedKeysValue中最后一个
    const lastKey = checkedKeysValue[checkedKeysValue.length - 1];
    setCheckedKeys([lastKey]);

    if (lastKey) {
      handleChangeMap(node.obj);
      publish('searchWarnData', {
        data: node.obj,
      });
    } else {
      publish('searchWarnData', {
        data: {},
      });
      publish('searchCarRoute', {
        routeData: [],
        carData: [],
        truckPlanData: [],
        speedRouteList: [],
        jamRouteList: [], //拥堵
        severeJamRouteList: [], //严重拥堵
        stopPointData: [],
        isClear: true,
      });
      setShowTop(true);
    }
  };
  const getSpeedData = (speedData: any, polyline: any) => {
    let data = [];
    let newSpeedData = [];
    for (let i = 0; i < speedData.length; i++) {
      const item = speedData[i];
      const newArray = polyline.slice(item[0], item[1] + 1);
      if (newArray.length) {
        newSpeedData.push(newArray);
      }
    }
    data = newSpeedData.map((item) => {
      let new_route = [];
      for (var i = 0; i < item.length; i += 2) {
        new_route.push([item[i + 1], item[i]]);
      }
      var new_pl = [];
      for (var i = 0; i < new_route.length - 1; i++) {
        new_pl.push([new_route[i], new_route[i + 1]]);
      }
      return new_pl;
    });
    return data;
  };
  // 组织缓行、拥堵、严重拥堵数据
  const getSpeedRouteData = (speedData: any, initSpeed: any, item: any, new_polyline: any) => {
    let speedRoute = getSpeedData(speedData, new_polyline);
    const newSpeenData = speedRoute.map((route, index) => {
      // 找出speed中polyline_idx与route相同的索引
      const polylineIndex = speedData[index];
      const routeIndex = initSpeed.findIndex(
        (it) => JSON.stringify(it.polyline_idx) === JSON.stringify(polylineIndex),
      );
      return {
        speed: routeIndex > -1 ? initSpeed[routeIndex].speed : 0,
        distance: routeIndex > -1 ? initSpeed[routeIndex].distance : 0,
        data: route.map((it) => {
          return {
            coords: it, //[[经度，纬度],[经度，纬度]]
            plateNumber: item.plate_number,
            startPoint: item.loading_place,
            endPoint: item.unloading_place,
          };
        }),
      };
    });
    const maxValue = newSpeenData.reduce(
      (max, current) => Math.max(max, current.distance),
      -Infinity,
    );
    // 找出距离最长的那一段
    const updatedArr = newSpeenData.map((item) => ({
      ...item,
      isMax: item.distance === maxValue,
    }));
    return updatedArr;
  };
  const handleChangeMap = async (item: any) => {
    const { start_point_location, end_point_location, loading_place, unloading_place } = item;
    // 优先看start_point_location 有就查 没有就用startPoint
    // 四个字段都为空 不能查
    // 起点里面都为空 或者终点都为空 不能查
    if ((!start_point_location && !loading_place) || (!end_point_location && !unloading_place)) {
      message.error('起止地点不能为空');
      return;
    }
    const startLocation = start_point_location ? JSON.parse(start_point_location) : null;
    const endLocation = end_point_location ? JSON.parse(end_point_location) : null;

    let resData = await getWayBillMileageWeigh({
      transportOrderNo: item.transport_order_no,
      startPoint: item.loading_place,
      endPoint: item.unloading_place,
      startPointLocation: startLocation ? `${startLocation.lat},${startLocation.lng}` : '',
      endPointLocation: endLocation ? `${endLocation.lat},${endLocation.lng}` : '',
      plateNumber: item.plate_number,
      getSpeed: 1,
      // transportOrderNo: 'TBSLS2024053100000260YSD0198',
      // startPoint: '蚌埠天邦饲料科技有限公司',
      // endPoint: '河南省周口市沈丘县河南省沈丘县李老庄梁庄行政村孝陈庄068号',
      // plateNumber: '冀T78777',
    });
    if (resData?.code === 200) {
      const { routes, ...rest } = resData.data;
      // 车辆实时位置（来自邦运通上报）
      const location = rest.location ? JSON.parse(rest.location) : null;
      let carData: any = [];
      if (location) {
        // 有点位 没有剩余时间和距离字段
        carData = location
          ? [
              {
                name: '车辆',
                value: location ? [Number(location.lng), Number(location.lat)] : [],
                ...rest,
                naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,
                distance: 0,
                duration: 0,
                plateNumber: item.plate_number,
                startPoint: item.loading_place || '',
                endPoint: item.unloading_place || '',
              },
            ]
          : [];

        // 剩余里程  从这个接口获取 成功后更新车辆点位数据
        let remainingData = await getDrivingRoutePlanning({
          startPointLocation: `${location.lat},${location.lng}`,
          endPoint: item.unloading_place,
        });
        if (remainingData?.code === 200) {
          const distance = remainingData.data?.distance; //米
          const duration = remainingData.data?.duration; //分钟
          carData = location
            ? [
                {
                  name: '车辆',
                  value: location ? [Number(location.lng), Number(location.lat)] : [],
                  ...rest,
                  naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,

                  distance,
                  duration,
                  plateNumber: item.plate_number,
                  startPoint: item.loading_place || '',
                  endPoint: item.unloading_place || '',
                },
              ]
            : [];
        } else {
          message.error(remainingData.msg || '查询失败');
        }
      }

      // 停车点数据
      const uploadRecordList = resData?.data?.uploadRecordList || [];
      let stopPointData =
        Array.isArray(uploadRecordList) && uploadRecordList.length
          ? uploadRecordList.map((item) => {
              const delivery_location = item.delivery_location
                ? JSON.parse(item.delivery_location)
                : {};
              return {
                ...item,
                value: [Number(delivery_location.lng), Number(delivery_location.lat)],
              };
            })
          : [];
      // 没有实时上报的 再查询车辆实时位置
      if (!location) {
        // 查询车辆实时位置
        let res = await queryRouterPath({
          carNo: item.plate_number,
          carColor: 2,
          parkMins: 10,
          startPoint: item.loading_place,
          endPoint: item.unloading_place,
          startPointLocation: startLocation ? `${startLocation.lat},${startLocation.lng}` : '',
          endPointLocation: endLocation ? `${endLocation.lat},${endLocation.lng}` : '',
          // 当前时间往前十分钟
          startTime: moment().subtract(10, 'minutes').format('YYYY-MM-DD HH:mm:ss'),
          endTime: moment().format('YYYY-MM-DD HH:mm:ss'),
        });
        if (res.code === 200) {
          const trackList = res.rows.length ? res.rows[0].trackList : [];
          const lat = trackList.length ? trackList[trackList.length - 1].lat : '';
          const lon = trackList.length ? trackList[trackList.length - 1].lon : '';
          if (Array.isArray(trackList) && trackList.length) {
            carData = trackList.length
              ? [
                  {
                    name: '车辆',
                    value: trackList.length
                      ? [
                          Number(trackList[trackList.length - 1].lon),
                          Number(trackList[trackList.length - 1].lat),
                        ]
                      : [],
                    ...rest,
                    naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,
                    distance: 0,
                    duration: 0,
                    plateNumber: item.plate_number,
                    startPoint: item.loading_place,
                    endPoint: item.unloading_place,
                  },
                ]
              : [];
            // 剩余里程
            let remainingData = await getDrivingRoutePlanning({
              startPointLocation: `${lat},${lon}`,
              endPoint: item.unloading_place,
            });
            if (remainingData?.code === 200) {
              const distance = remainingData.data?.distance; //米
              const duration = remainingData.data?.duration; //分钟
              carData = trackList.length
                ? [
                    {
                      name: '车辆',
                      value: trackList.length
                        ? [
                            Number(trackList[trackList.length - 1].lon),
                            Number(trackList[trackList.length - 1].lat),
                          ]
                        : [],
                      ...rest,
                      naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,
                      distance,
                      duration,
                      plateNumber: item.plate_number,
                      startPoint: item.loading_place,
                      endPoint: item.unloading_place,
                    },
                  ]
                : [];
            } else {
              message.error(remainingData.msg || '查询车辆剩余里程数据失败');
            }
          }
        } else {
          message.error(res.msg || '查询车辆实时位置失败');
        }
      }
      const { polyline, ...rest2 } = routes;
      const speed = routes.speed ? JSON.parse(routes.speed) : [];
      // const polyline = routes.polyline ? JSON.parse(routes.polyline) : [];
      const new_polyline = polyline ? JSON.parse(polyline) : [];
      //坐标解压（返回的点串坐标，通过前向差分进行压缩）
      var kr = 1000000;
      for (var i = 2; i < new_polyline.length; i++) {
        new_polyline[i] = Number(new_polyline[i - 2]) + Number(new_polyline[i]) / kr;
      }
      //  调试数据
      // const speedData1 = [
      //   [0, 31],
      // [29,50]
      //   [100, 301],
      // ]; //缓行
      // const speedData2 = [[1372, 1375]]; //拥堵
      // const speedData4 = [[120, 201]]; //严重拥堵

      const speedData1 = speed
        .filter((it) => [1].includes(it.level)) //缓行
        .map((it) => it.polyline_idx);

      const speedData2 = speed
        .filter((it) => [2].includes(it.level)) //拥堵
        .map((it) => it.polyline_idx);

      const speedData4 = speed
        .filter((it) => [4].includes(it.level)) //严重拥堵
        .map((it) => it.polyline_idx);

      let speedRoute1 = getSpeedData(speedData1, new_polyline);
      // 缓行路段
      const speedRouteList = getSpeedRouteData(speedData1, speed, item, new_polyline);
      // const speedRouteList = speedRoute1.map((route, index) => {
      //   // 找出speed中polyline_idx与route相同的索引
      //   const polylineIndex = speedData1[index];
      //   const routeIndex = speed.findIndex(
      //     (it) => JSON.stringify(it.polyline_idx) === JSON.stringify(polylineIndex),
      //   );
      //   return {
      //     name: `缓行路段${index + 1}`,
      //     speed: routeIndex > -1 ? speed[routeIndex].speed : 0,
      //     distance: routeIndex > -1 ? speed[routeIndex].distance : 0,
      //     length:
      //       Array.isArray(polylineIndex) && polylineIndex.length
      //         ? polylineIndex[1] - polylineIndex[0]
      //         : 0,
      //     data: route.map((it) => {
      //       return {
      //         coords: it, //[[经度，纬度],[经度，纬度]]
      //         plateNumber: item.plate_number,
      //         startPoint: item.loading_place,
      //         endPoint: item.unloading_place,
      //       };
      //     }),
      //   };
      // });
      let speedRoute2 = getSpeedData(speedData2, new_polyline);
      // 拥堵路段
      const jamRouteList = getSpeedRouteData(speedData2, speed, item, new_polyline);
      // const jamRouteList = speedRoute2.map((route, index) => {
      //   // 找出speed中polyline_idx与route相同的索引
      //   const polylineIndex = speedData2[index];

      //   const routeIndex = speed.findIndex(
      //     (it) => JSON.stringify(it.polyline_idx) === JSON.stringify(polylineIndex),
      //   );
      //   return {
      //     name: `拥堵路段${index + 1}`,
      //     speed: routeIndex > -1 ? speed[routeIndex].speed : 0,
      //     distance: routeIndex > -1 ? speed[routeIndex].distance : 0,
      //     length:
      //       Array.isArray(polylineIndex) && polylineIndex.length
      //         ? polylineIndex[1] - polylineIndex[0]
      //         : 0,
      //     data: route.map((it) => {
      //       return {
      //         coords: it, //[[经度，纬度],[经度，纬度]]
      //         plateNumber: item.plate_number,
      //         startPoint: item.loading_place,
      //         endPoint: item.unloading_place,
      //       };
      //     }),
      //   };
      // });

      let speedRoute4 = getSpeedData(speedData4, new_polyline);
      // 拥堵路段
      const severeJamRouteList = getSpeedRouteData(speedData4, speed, item, new_polyline);
      // const severeJamRouteList = speedRoute4.map((route, index) => {
      //   // 找出speed中polyline_idx与route相同的索引
      //   const polylineIndex = speedData4[index];

      //   const routeIndex = speed.findIndex(
      //     (it) => JSON.stringify(it.polyline_idx) === JSON.stringify(polylineIndex),
      //   );
      //   return {
      //     name: `严重拥堵路段${index + 1}`,
      //     speed: routeIndex > -1 ? speed[routeIndex].speed : 0,
      //     distance: routeIndex > -1 ? speed[routeIndex].distance : 0,
      //     length:
      //       Array.isArray(polylineIndex) && polylineIndex.length
      //         ? polylineIndex[1] - polylineIndex[0]
      //         : 0,
      //     data: route.map((it) => {
      //       return {
      //         coords: it, //[[经度，纬度],[经度，纬度]]
      //         plateNumber: item.plate_number,
      //         startPoint: item.loading_place,
      //         endPoint: item.unloading_place,
      //       };
      //     }),
      //   };
      // });

      let pl = [];

      //将解压后的坐标放入点串数组pl中
      for (var i = 0; i < new_polyline.length; i += 2) {
        pl.push([new_polyline[i + 1], new_polyline[i]]);
      }
      // 把一维数组分割成二维数组，并且二维数组中第一个元素等于
      var new_pl = [];
      for (var i = 0; i < pl.length - 1; i++) {
        new_pl.push([pl[i], pl[i + 1]]);
      }
      const truckPlanData = new_pl.map((it) => {
        return {
          ...rest,
          coords: it,
          routes: { ...rest2 },
          plateNumber: item.plate_number,
          startPoint: item.loading_place,
          endPoint: item.unloading_place,
          loadingFarm: item.loading_farm,
          unloadingFarm: item.unloading_farm,
          naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,
        };
      });
      let routeDataArr = [];
      for (let i = 0; i < stopPointData.length - 1; i++) {
        routeDataArr.push([stopPointData[i].value, stopPointData[i + 1].value]);
      }
      const routeData = routeDataArr.map((it) => {
        return {
          ...rest,
          coords: it,
          routes: { ...rest2 },
          plateNumber: item.plate_number,
          startPoint: item.loading_place,
          endPoint: item.unloading_place,
          loadingFarm: item.loading_farm,
          unloadingFarm: item.unloading_farm,
          naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,
        };
      });

      publish('searchCarRoute', {
        routeData, //行驶路线
        carData,
        stopPointData,
        truckPlanData, //导航路线
        speedRouteList, //缓行
        jamRouteList, //拥堵
        severeJamRouteList, //严重拥堵
      });
    } else {
      message.error(resData.msg || '查询失败');
    }
  };
  //   切换数据类型
  const handleSelectType = (value: string) => {
    setTypeActive(value);
    queryCarrierCarStatistics({
      status: value === 'all' ? '' : value,
      plateNumber: searchValue,
    });
  };
  //   输入车牌号查询
  const handleInput = (e: any) => {
    // 查找树节点
    const searchKey = e.target.value;
    setSearchValue(searchKey);
    if (!searchKey) {
      setExpandedKeys(['all']);
      queryCarrierCarStatistics({
        status: typeActive === 'all' ? '' : typeActive,
        plateNumber: '',
      });
    }
  };
  const handleSearch = () => {
    queryCarrierCarStatistics({
      status: typeActive === 'all' ? '' : typeActive,
      plateNumber: searchValue,
    });
    // const expandedKeysList = searchmapcompanyTree(searchValue, treeData, 'plate_number');
    // setExpandedKeys([...expandedKeys, ...expandedKeysList]);
  };
  const renderTreeNodes = (data: any) =>
    data.map((item: any) => {
      const { status, alarmFlag, stopFlag, isLeaf } = item;
      const statusDesc = tabList.find((item) => item.value === status)?.label;
      if (isLeaf) {
        return (
          <TreeNode
            checkable={true}
            isLeaf={isLeaf}
            key={item.id}
            title={
              <Space
                className={styles.treeNodeText}
                size="small"
                onClick={() => {
                  onCheck([item.id], {
                    node: {
                      obj: item,
                    },
                  });
                }}
              >
                <span>{item.plate_number}</span>
                {status ? (
                  <div
                    className={styles.statusTag}
                    style={{
                      color: statusColor[status],
                      border: `1px solid ${statusColor[status]}`,
                    }}
                  >
                    {statusDesc}
                  </div>
                ) : (
                  ''
                )}

                {stopFlag === '1' ? (
                  <div className={styles.tagIcon2}>
                    <CustomIcon type="icon-icon02_zanting" />
                  </div>
                ) : (
                  <div className={styles.tagIcon1}>
                    <CustomIcon type="icon-icon01_xingshi" />
                  </div>
                )}
                {alarmFlag === '1' ? <CustomIcon type="icon-icon03_yujing" /> : ''}
              </Space>
            }
            obj={item}
          ></TreeNode>
        );
      } else {
        const number =
          item.children.length && item.carrier_name !== '全部车辆'
            ? `(${item.children.length})`
            : '';
        return (
          <TreeNode
            checkable={false}
            isLeaf={isLeaf}
            key={item.id}
            title={
              <div className={styles.treeNodeText} title={`${item.carrier_name}${number}`}>
                {item.carrier_name}
                {item.children.length && item.carrier_name !== '全部车辆' ? (
                  <span>({item.children.length})</span>
                ) : (
                  ''
                )}
                {item.number && item.carrier_name === '全部车辆' ? (
                  <span>({item.number})</span>
                ) : (
                  ''
                )}
              </div>
            }
            obj={item}
          >
            {item.children && renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
    });
  return (
    <div className={isShowLeft ? styles.carTreeWarp : styles.carTreeWarpHidden}>
      <BoxHeader title="车辆运行情况" onClose={onCloseLeft} />
      <div className={styles.searchWarp}>
        <Input
          placeholder="请输入车牌号查询"
          className={styles.searchInput}
          onChange={handleInput}
        />
        <SearchOutlined className={styles.searchBtn} onClick={handleSearch} />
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
          <div className={styles.tagIcon}>
            <CustomIcon type="icon-icon02_zanting" />
          </div>
          <span>已停车</span>
        </div>
        <div className={styles.carTag3}>
          <div className={styles.tagIcon}>
            <CustomIcon type="icon-icon03_yujing" />
          </div>
          <span>车辆异常</span>
        </div>
      </div>
      <div className={styles.treeContent}>
        {treeLoading ? (
          <Loading show={treeLoading} tip="加载中" />
        ) : treeData.length ? (
          <Tree
            checkable
            checkedKeys={checkedKeys}
            onExpand={onExpand}
            expandedKeys={expandedKeys}
            autoExpandParent={autoExpandParent}
            onCheck={onCheck}
          >
            {renderTreeNodes(treeData)}
          </Tree>
        ) : (
          <div className={styles.nodata}>暂无数据</div>
        )}
      </div>
    </div>
  );
}
