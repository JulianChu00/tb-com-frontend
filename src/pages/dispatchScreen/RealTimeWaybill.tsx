/*
 * @fileTile:
 * @Description:实时运单数据
 * @Autor: zsf
 * @Date: 2024-04-22 13:56:51
 * @LastEditTime: 2024-08-08 11:10:23
 */
import React, { useRef, useState, useEffect } from 'react';
import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import _ from 'lodash';
import styles1 from '@/pages/commonStyle.less';
import { IMAGE_PATH } from '@/utils/common';
import { Space, message } from 'antd';
import { usePublish, useSubscribe, useUnsubscribe } from '@/utils/pubsubHook';
import { getRealTimeWayBill, getWayBillMileageWeigh, getCarLocationList } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';
import classNames from 'classnames';
import { queryRouterPath } from '@/services/Common';

const iconNormalMap = {
  猪只: 'yundan01.png',
  饲料: 'yundan02.png',
  食品: 'yundan03.png',
  物资: 'yundan04.png',
};
const iconWarnMap = {
  猪只: 'yundan001.png',
  饲料: 'yundan002.png',
  食品: 'yundan003.png',
  物资: 'yundan004.png',
};
const columns = [
  {
    title: '车牌',
    width: '15%',
  },
  {
    title: '货物',
    width: '15%',
  },
  {
    title: '客户',
    width: '20%',
  },
  {
    title: '目的地',
    width: '28%',
  },
  {
    title: '状态',
    width: '12%',
  },
  {
    title: '时间',
    width: '10%',
  },
];

let Timer;
let isClearTimer = false;
let backMap: any = null;
export default function RealTimeWaybill(props: any) {
  const { dateRange, isOpenDatePanel, onCloseRight, isAmapVisible, refreshFlag, deptNoStr } = props;
  const unsubscribe = useUnsubscribe();

  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true); //数据加载
  const [currentData, setCurrentData] = useState(''); //当前选中
  const [bizType, setBizType] = useState('');
  const timerRef = useRef(null);
  const clearTime = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };
  const queryData = (type?: string) => {
    setBizType(type);
    setLoading(true);
    setDataList([]);

    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      limitSize: 20,
      bizType: type || bizType || '',
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getRealTimeWayBill(params).then((res: any) => {
      if (res.code === 200) {
        // 取前20条
        setDataList(res.data.slice(0, 20));
        setLoading(false);
        if (res.data.length) {
          if (timerRef.current) {
            clearTime();
          }

          initTimer();
        }
      } else {
        message.error({
          content: res.msg || '获取实时数据失败',
          style: {
            marginTop: '30vh',
          },
        });
        setDataList([]);
        setLoading(false);
      }
    });
  };

  const initTimer = () => {
    if (dataContentDomRef && dataContentDomRef.current) {
      dataContentDomRef.current.onmouseover = () => {
        clearTime();
      };
      dataContentDomRef.current.onmouseout = () => {
        if (isClearTimer) {
          return;
        }
        timerRef.current = setInterval(animation, 50);
      };
      timerRef.current = setInterval(animation, 50);
    }
  };

  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryData('');
    }
  }, [isOpenDatePanel, deptNoStr]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryData('');
    }
  }, [refreshFlag]);

  useEffect(() => {
    unsubscribe(backMap);
    backMap = useSubscribe('backMap', function (msg: any, result: any) {
      const { isBack, fromType } = result;
      // 返回地图并且是点过实时运单数据后返回的 才重新开启定时器（直接从地图进去amap的返回 不需要开启）
      if (isBack && fromType === 'realtime') {
        isClearTimer = false;
        timerRef.current = setInterval(animation, 50);
        setCurrentData('');
      }
    });
    return () => {
      clearTime();
    };
  }, []);
  const animation = () => {
    if (dataContentDomRef && dataContentDomRef.current && content1Dom && content1Dom.current) {
      if (dataContentDomRef.current.scrollTop >= content1Dom.current.offsetHeight) {
        dataContentDomRef.current.scrollTop = 0;
      } else {
        dataContentDomRef.current.scrollTop++;
      }
    }
  };
  // 点击行 清除定时器
  const onClickRow = () => {
    clearInterval(Timer);
    Timer = null;
    isClearTimer = true;
    clearTime();
  };
  return (
    <div className={styles.realTimeBill}>
      <BoxHeader title="实时运单数据" onClose={onCloseRight} queryData={queryData} />
      <div className={styles.realTimeBillContent}>
        <div className={styles.realTimeBillTableHeader}>
          {columns.map((item, index) => (
            <div key={index} style={{ width: item.width }}>
              {item.title}
            </div>
          ))}
        </div>
        <div className={styles.realTimeBillTableBody} ref={dataContentDomRef}>
          <DataCont
            onClickRow={onClickRow}
            dataList={dataList}
            content1Dom={content1Dom}
            loading={loading}
            isAmapVisible={isAmapVisible}
            setCurrentData={setCurrentData}
            currentData={currentData}
          />
          {Array.isArray(dataList) && dataList.length > 7 ? (
            <DataCont
              onClickRow={onClickRow}
              dataList={dataList}
              content1Dom={content1Dom}
              loading={loading}
              isAmapVisible={isAmapVisible}
              setCurrentData={setCurrentData}
              currentData={currentData}
            />
          ) : (
            ''
          )}
        </div>
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom, loading, onClickRow, currentData, setCurrentData } = props;

  if (!dataList.length) {
    return (
      <div className={styles.realTimeBillTableCont} ref={content1Dom}>
        <Loading show={loading} tip="载入中" />
      </div>
    );
  }

  const publish = usePublish();

  const handleChangeMap = async (item: any) => {
    setCurrentData(item.transport_order_no);
    const { loading_location, unloading_location, loading_place, unloading_place, order_type } =
      item;
    // 优先看loading_location 有就查 没有就用loading_place
    // 四个字段都为空 不能查
    // 起点里面都为空 或者终点都为空 不能查
    if ((!loading_location && !loading_place) || (!unloading_location && !unloading_place)) {
      message.error({
        content: order_type.indexOf('食品')
          ? 'MES单据同步客户收货地址为空，需到MES中检查'
          : '起止地点不能为空',
        style: {
          marginTop: '30vh',
        },
      });
      return;
    }
    message.warning('查询中，请稍后');
    const startLocation = loading_location ? JSON.parse(loading_location) : null;
    const endLocation = unloading_location ? JSON.parse(unloading_location) : null;
    let resData = await getWayBillMileageWeigh({
      transportOrderNo: item.transport_order_no,
      startPoint: item.loading_place,
      endPoint: item.unloading_place,
      startPointLocation: startLocation ? `${startLocation.lat},${startLocation.lng}` : '',
      endPointLocation: endLocation ? `${endLocation.lat},${endLocation.lng}` : '',
      plateNumber: item.plate_number,
    });
    if (resData?.code === 200) {
      const { routes, ...rest } = resData.data;
      // 车辆实时位置（来自邦运通上报）
      const location = rest.location ? JSON.parse(rest.location) : null;
      let carData = location
        ? [
            {
              name: '车辆',
              value: [Number(location.lng), Number(location.lat)],
              ...rest,
              plateNumber: item.plate_number,
              startPoint: item.loading_place,
              endPoint: item.unloading_place,
              loadingFarm: item.loading_farm,
              unloadingFarm: item.unloading_farm,
            },
          ]
        : [];

      const { polyline, ...rest2 } = routes;
      const new_polyline = polyline ? JSON.parse(polyline) : [];
      let pl = [];
      //坐标解压（返回的点串坐标，通过前向差分进行压缩）
      var kr = 1000000;
      for (var i = 2; i < new_polyline.length; i++) {
        new_polyline[i] = Number(new_polyline[i - 2]) + Number(new_polyline[i]) / kr;
      }
      //将解压后的坐标放入点串数组pl中
      for (var i = 0; i < new_polyline.length; i += 2) {
        pl.push([new_polyline[i + 1], new_polyline[i]]);
      }
      // 把一维数组分割成二维数组，并且二维数组中第一个元素等于
      var new_pl = [];
      for (var i = 0; i < pl.length - 1; i++) {
        new_pl.push([pl[i], pl[i + 1]]);
      }
      const routeData = {
        type: 'route',
        data: new_pl.map((it) => {
          return {
            ...rest,
            coords: it,
            routes: { ...rest2 },
            plateNumber: item.plate_number,
            startPoint: item.loading_place,
            endPoint: item.unloading_place,
            orderTypeDesc: item.order_type,
            loadingFarm: item.loading_farm,
            unloadingFarm: item.unloading_farm,
          };
        }),
      };

      publish('changeMapCharts', {
        routeData,
        carData,
      });
      onClickRow();
    }
  };

  return (
    <div className={styles.realTimeBillTableCont} ref={content1Dom}>
      {dataList.map((item: any, index: number) => {
        return (
          <div
            onClick={() => {
              handleChangeMap(item);
            }}
            key={index}
            className={classNames({
              [styles.realTimeBillTableRow]: true,
              [styles.realTimeBillTableRowSelect]: currentData === item.transport_order_no,
            })}
            style={{ color: item.isOnline ? '#FF2C2C' : '#fff' }}
          >
            <div style={{ width: '15%' }}>{item.plate_number}</div>
            <div style={{ width: '15%' }} className={styles.goodItem}>
              <img
                src={
                  item.isOnline
                    ? `${IMAGE_PATH}/screen/${iconWarnMap[item.order_type]}`
                    : `${IMAGE_PATH}/screen/${iconNormalMap[item.order_type]}`
                }
                className={styles.goodItemImg}
              />
              <span className={styles.goodItemLabel}>{item.order_type}</span>
            </div>
            <div
              style={{ width: '20%' }}
              className={styles1.overFlowEllipsis}
              title={item.unloading_farm}
            >
              {item.unloading_farm || '-'}
            </div>
            <div
              style={{ width: '28%' }}
              className={styles1.overFlowEllipsis}
              title={item.unloading_place}
            >
              {item.unloading_place || '-'}
            </div>
            <div
              style={{ width: '12%' }}
              className={styles1.overFlowEllipsis}
              title={item.transportStatusDesc}
            >
              {item.transportStatusDesc || '-'}
            </div>
            <div
              style={{ width: '10%' }}
              className={styles1.overFlowEllipsis}
              title={item.create_time}
            >
              {/* 食品显示月日 */}
              {item.create_time
                ? item.order_type === '食品'
                  ? moment(item.create_time).format('MM/DD')
                  : moment(item.create_time).format('HH:mm')
                : '-'}
            </div>
          </div>
        );
      })}
    </div>
  );
}
