/*
 * @fileTile:
 * @Description::
 * @Autor: zsf
 * @Date: 2024-04-24 10:27:07
 * @LastEditTime: 2024-08-09 11:27:39
 */
import 'echarts-extension-amap';
import '@/global.less';
import china from './China.json';

import _ from 'lodash';
import { IMAGE_PATH } from '@/utils/common';
import moment from 'moment';
import { formatNumber, money2Thousandth, openNewRoute } from '@/utils/utils';

// 设置点击事件节流时间
export const throttleTime = 1000;
// 车辆过滤类型
export const mapLegendMap = [
  {
    key: '猪只',
    icon: `${IMAGE_PATH}/screen/zhuzhi02.png`,
    iconSelect: `${IMAGE_PATH}/screen/zhuzhi01.png`,
  },
  {
    key: '饲料',
    icon: `${IMAGE_PATH}/screen/siliao02.png`,
    iconSelect: `${IMAGE_PATH}/screen/siliao01.png`,
  },
  {
    key: '食品',
    icon: `${IMAGE_PATH}/screen/shipin02.png`,
    iconSelect: `${IMAGE_PATH}/screen/shipin01.png`,
  },
];
// 车牌号显示 苏A•12345
// amap地图参数
export const mapParams = {
  zoom: 8,
  center: [117.2461, 32.0361],
  coordinates: [],
  name: '',
};
// 首页顶部tab
export const typeList = [
  {
    label: '饲料',
    value: 'feed',
  },
  {
    label: '猪只',
    value: 'pig',
  },
  {
    label: '食品',
    value: 'food',
  },
  // {
  //   label: '物资',
  //   value: 'good',
  // },
];
export const showCarCode = (carCode: string) => {
  if (!carCode) return;
  const first = carCode.substring(0, 2);
  const last = carCode.substring(carCode.length - 5);
  return `${first}·${last}`;
};

// 地图鼠标经过省份tooltip
export function provinceTooltip(params: any) {
  const { data } = params;
  if (!data) return '';

  const {
    carrierNum,
    carNum,
    onlineVehicle,
    availableVehicle,
    completedTransport,
    totalMileage,
    totalWarnTimes,
  } = data;
  let imgHtmlStr = `<img src="${IMAGE_PATH}/screen/dingwei.png" style="width:20px;height:20px;margin-top:-3px" />`;
  const provinceName = _.get(params, 'name', '');
  const new_carrierNum = carrierNum || '暂无';
  const new_carNum = carNum || '暂无';
  const new_onlineVehicle = onlineVehicle || '暂无';
  const new_availableVehicle = availableVehicle > 0 ? availableVehicle : '暂无';
  const new_completedTransport = completedTransport || '暂无';
  const new_totalMileage = totalMileage ? totalMileage.toFixed(2) : '暂无';
  const new_totalWarnTimes = totalWarnTimes || '暂无';

  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;">' +
    '<div style="display:flex;align-items:center;height:40px">' +
    '<div style="width:4px;height:18px;background:#008AFF"></div>' +
    '<div style="width:100%;margin-left:20px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    provinceName +
    '<span>省运力情况</span>' +
    '</span>' +
    '</div>' +
    '</div>' +
    '<div style="line-height:28px;padding:0 20px 20px 20px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '承运商数量:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_carrierNum +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '车辆数量:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_carNum +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '可用车辆:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_availableVehicle +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '在途车辆:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_onlineVehicle +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '已完成运单:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_completedTransport +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '总里程(KM):' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_totalMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '总报警次数:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_totalWarnTimes +
    '</span>' +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 地图鼠标经过猪场tooltip
export function feedTooltip(params: any) {
  const { data } = params;
  if (!data) return '';
  const depName = data.depName || '-';
  const name = data.name || '-';

  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;">' +
    '<div style="display:flex;align-items:center;height:40px;padding-right: 5px;">' +
    '<div style="width:4px;height:18px;background:#008AFF"></div>' +
    '<div style="width:100%">' +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    depName +
    '</span>' +
    '</div>' +
    '</div>' +
    '<div style="padding:0 10px 10px 10px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    name +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 鼠标经过地图上的车辆tooltip
export function vehicleTooltip(params: any) {
  const orderType = params.orderType || '';
  const toCnt = params.data.toCnt || 0;
  const fromCnt = params.data.fromCnt || 0;
  const weigh = params.data.weigh || 0;
  const title = orderType === '食品' ? '此处送达客户车次数：' : '此处出发车辆：';

  let pointHtmlString =
    Array.isArray(params.fromList) && params.fromList.length
      ? params.fromList
          .map((it) => {
            const location_flag = it.location_flag; //0是有定位的 1无定位
            return `<div>
  <img src="${IMAGE_PATH}/screen/point.png" style="width: 8px;margin-top:-3px ;margin-right:3px"/>
  <span style="color:${location_flag == 1 ? 'red' : '#fff'}">${it.unloading_farm_desc}</span>
  </div>`;
          })
          .join('')
      : '';
  let imgHtmlStr = `<img src="${IMAGE_PATH}/screen/dingwei.png" style="width:20px;height:20px;margin-top:-3px" />`;
  let tipHtml = '';
  let fromListHtml =
    Array.isArray(params.fromList) && params.fromList.length
      ? '<div class="fromListWarp">' +
        '<div class="leftFactory">' +
        params.factoryName +
        '</div>' +
        '<div style="position:relative;width:25px;height:2px;background:#4AB5FF;margin:40px 5px">' +
        '<div style="position:absolute;top:-3px;right:0;width:6px;height:2px;background:#4AB5FF;transform:rotate(45deg)"></div>' +
        '</div>' +
        '<div style="display: flex;flex-direction: column;justify-content:space-evenly;">' +
        pointHtmlString +
        '</div>' +
        '</div>'
      : '';

  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);height:auto;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;">' +
    '<div  style="display:flex;align-items:center;height:40px">' +
    '<div  style="width:4px;height:18px;background:#008AFF"></div>' +
    '<div style="width:100%; margin-left:20px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    params.factoryName +
    '</span>' +
    '</div>' +
    '</div>' +
    '<div style="padding:0 20px 20px 20px;">' +
    fromListHtml +
    '<div style="line-height:28px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '前往此处车辆：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    toCnt +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    title +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    fromCnt +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '装货总量(吨)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    weigh +
    '</span>' +
    '</div>' +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 鼠标经过地图上的轨迹tooltip
export function trackTooltip(params: any) {
  const { data } = params;
  const { naviagtionMileage, gpsFullMileage, weight, deliveryDate, goodsList, transportOrderNo } =
    data;
  const plateNumber = _.get(params, 'data.plateNumber', '暂无车牌号');
  const startPoint = _.get(params, 'data.startPoint', '');
  const endPoint = _.get(params, 'data.endPoint', ' ');
  const loadingFarm = _.get(params, 'data.loadingFarm', '');
  const unloadingFarm = _.get(params, 'data.unloadingFarm', ' ');
  const new_naviagtionMileage = naviagtionMileage ? Number(naviagtionMileage).toFixed(2) : '暂无';
  const orderTypeDesc = _.get(params, 'data.orderTypeDesc', '');
  const new_settleMileage = gpsFullMileage ? Number(gpsFullMileage).toFixed(2) : '暂无';
  const new_weight = weight ? weight.toFixed(2) : '暂无';
  const new_deliveryDate = deliveryDate ? moment(deliveryDate).format('YYYY/MM/DD HH:mm') : '';

  const newStartPoint = startPoint || loadingFarm;
  const tooltipPreview = () => {
    if (orderTypeDesc === '食品') {
      openNewRoute(`/#/logistics/coldTransportOrder/list?salesOrderNo=${transportOrderNo}`);
    } else {
      openNewRoute(
        `/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${transportOrderNo}&from=transportOrder`,
      );
    }
  };
  window.tooltipPreview = tooltipPreview;

  const pointData = [endPoint || unloadingFarm];
  let pointHtmlString = pointData
    .map((it) => {
      return `<div  style="display:flex;align-items:center;flex:1">
  <img src="${IMAGE_PATH}/screen/point.png" style="width: 8px;margin-top:-3px;margin-right:3px "/>
  <span>${it}</span>
  </div>`;
    })
    .join('');
  const viewString = `<div style="color:#4AB5FF;font-size:14px;cursor: pointer;" onclick="tooltipPreview()">
    查看详情：>
    </div>`;

  let goodsString =
    Array.isArray(goodsList) && goodsList.length > 0
      ? goodsList
          .map((it) => {
            return `<span>【${it.goodsType}】/${it.weight}kg</span>`;
          })
          .join('')
      : '';

  let imgHtmlStr = `<img src="${IMAGE_PATH}/screen/chel.png" style="width:20px;height:20px;margin-top:-3px" />`;
  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);width:400px;height:auto;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;">' +
    '<div style="display:flex;align-items:center;height:40px">' +
    '<div  style="width:4px;height:18px;background:#008AFF"></div>' +
    '<div style="width:100%;margin-left:20px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    plateNumber +
    '</span>' +
    '</div>' +
    '</div>' +
    '<div style="padding:0 20px 10px 20px;">' +
    '<div class="fromListWarp">' +
    '<div style="height:100%;display:flex;align-items:center;white-space: break-spaces;flex:1">' +
    newStartPoint +
    '</div>' +
    '<div style="position:relative;width:25px;height:2px;background:#4AB5FF;margin:40px 5px;flex:0.1">' +
    '<div style="position:absolute;top:-3px;right:0;width:6px;height:2px;background:#4AB5FF;transform:rotate(45deg)"></div>' +
    '</div>' +
    '<div style="white-space: break-spaces;display:flex;align-items:center;flex:1">' +
    pointHtmlString +
    '</div>' +
    '</div>' +
    '<div style="line-height:28px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '导航里程(km)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_naviagtionMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '行驶里程(km)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_settleMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;white-space: break-spaces;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '货物/重量：' +
    goodsString +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '预计到达时间：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_deliveryDate +
    '</span>' +
    '</div>' +
    viewString +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 鼠标经过地图上的车辆
export function carTooltip(params: any) {
  const { data } = params;
  const { naviagtionMileage, gpsFullMileage, weight, deliveryDate } = data;
  const plateNumber = _.get(params, 'data.plateNumber', '暂无车牌号');
  const startPoint = _.get(params, 'data.startPoint', '');
  const endPoint = _.get(params, 'data.endPoint', ' ');
  const new_naviagtionMileage = naviagtionMileage ? Number(naviagtionMileage).toFixed(2) : '暂无';
  const orderTypeDesc = _.get(params, 'data.orderTypeDesc', '');
  const new_settleMileage = gpsFullMileage ? Number(gpsFullMileage).toFixed(2) : '暂无';
  const new_weight = weight ? weight.toFixed(2) : '暂无';
  const new_deliveryDate = deliveryDate ? moment(deliveryDate).format('YYYY/MM/DD HH:mm') : '';

  // 生成一个长度为5的数组
  const pointData = [endPoint];
  let pointHtmlString = pointData
    .map((it) => {
      return `<div   style="white-space: break-spaces;display:flex;align-items:center;flex:1">
  <img src="${IMAGE_PATH}/screen/point.png" style="width: 8px;margin-top:-3px;margin-right:3px "/>
  <span>${it}</span>
  </div>`;
    })
    .join('');
  let imgHtmlStr = `<img src="${IMAGE_PATH}/screen/chel.png" style="width:20px;height:20px;margin-top:-3px" />`;

  let driverBox = `<div class="driverBox">
  <div class="driverLeftWarp">
    <div>
      <img src="${IMAGE_PATH}/screen/headerImg.png" style="width:40px;height:40px" />
    </div>
    <div class="driverNameBox">
      <div class="driverName">张三</div>
      <div>15656230973</div>
    </div>
  </div>
  </div>`;
  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);height:auto;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;">' +
    '<div id="myElement" style="background: #008CFF;width: 100px;height:28px;line-height:28px;text-align:center;color:#fff;border-radius:0 8px 0 8px;float:right">路线偏移预警</div>' +
    '<div style="display:flex;align-items:center;height:40px">' +
    '<div  style="width:4px;height:18px;background:#008AFF"></div>' +
    '<div style="width:100%;margin-left:20px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    plateNumber +
    '</span>' +
    '</div>' +
    '</div>' +
    '<div style="padding:0 20px 10px 20px;">' +
    '<div class="fromListWarp">' +
    '<div style="height:100%;display:flex;align-items:center;white-space: break-spaces;flex:1">' +
    startPoint +
    '</div>' +
    '<div style="position:relative;width:25px;height:2px;background:#4AB5FF;margin:40px 5px;flex:0.1">' +
    '<div style="position:absolute;top:-3px;right:0;width:6px;height:2px;background:#4AB5FF;transform:rotate(45deg)"></div>' +
    '</div>' +
    '<div style="flex:1;">' +
    pointHtmlString +
    '</div>' +
    '</div>' +
    driverBox +
    '<div style="line-height:28px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '承运商：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    '湖北誓师大会是的是的好的' +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '类型' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    orderTypeDesc +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '导航里程(km)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_naviagtionMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '行驶里程(km)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_settleMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '货物/重量：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    orderTypeDesc +
    '/' +
    new_weight +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '预计到达时间：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:16px;">' +
    new_deliveryDate +
    '</span>' +
    '</div>' +
    '<div style="color:#00C8FF;font-size:14px;margin-left:10px">' +
    '查看详情 >' +
    '</div>' +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 当前日期
export const currentDate = moment().format('M月D日');
// 组织航线图数据
export const getLineData = (list: any) => {
  const new_list = list.filter((item: any) => {
    const loading_location = item.loading_location ? JSON.parse(item.loading_location) : null;
    const unloading_location = item.unloading_location ? JSON.parse(item.unloading_location) : null;
    return (
      loading_location &&
      unloading_location &&
      Number(loading_location.lng) &&
      Number(loading_location.lat) &&
      Number(unloading_location.lng) &&
      Number(unloading_location.lat)
    );
  });
  // 过滤掉经纬度为Null或者0的数据

  const linesData = new_list.map((item: any) => {
    const loading_location = item.loading_location ? JSON.parse(item.loading_location) : null;
    const unloading_location = item.unloading_location ? JSON.parse(item.unloading_location) : null;
    return {
      ...item,
      value: item.loading_farm_desc,
      fromName: item.loading_farm_desc,
      toName: item.unloading_farm_desc,
      coords: [
        [Number(loading_location.lng), Number(loading_location.lat)],
        [Number(unloading_location.lng), Number(unloading_location.lat)],
      ],
    };
  });
  return linesData;
};
// 设置地图数据
export const setLinesData = (option: any, fromLineData: any, toLineData: any) => {
  let series = option.series;
  // 判断series中是否含有出发航线
  const isHasFromLine = series.find((item: any) => item.name === '出发线路');
  // 如果series中没有出发航线，则添加
  if (!isHasFromLine) {
    series = [
      ...option.series,
      {
        name: '出发线路',
        type: 'lines',
        zlevel: 2,
        effect: {
          show: true,
          period: 6, //箭头指向速度，值越小速度越快
          trailLength: 0, //特效尾迹长度[0,1]值越大，尾迹越长重
          symbol: 'arrow', //箭头图标
          symbolSize: 8, //图标大小
          color: '#ffa022',
        },
        lineStyle: {
          normal: {
            color: '#ffa022',
            width: 2, //尾迹线条宽度
            opacity: 1, //尾迹线条透明度
            curveness: 0.2, //尾迹线条曲直度
          },
        },
        data: fromLineData,
      },
      {
        name: '到达线路',
        type: 'lines',
        zlevel: 2,
        effect: {
          show: true,
          period: 6, //箭头指向速度，值越小速度越快
          trailLength: 0, //特效尾迹长度[0,1]值越大，尾迹越长重
          symbol: 'arrow', //箭头图标
          symbolSize: 8, //图标大小
          color: '#a36dcf',
        },
        lineStyle: {
          normal: {
            color: '#a36dcf',
            width: 2, //尾迹线条宽度
            opacity: 1, //尾迹线条透明度
            curveness: 0.2, //尾迹线条曲直度
          },
        },
        data: toLineData,
      },
    ];
  } else {
    series = option.series.map((item) => {
      if (item.name === '出发线路') {
        return {
          ...item,
          data: fromLineData,
        };
      } else if (item.name === '到达线路') {
        return {
          ...item,
          data: toLineData,
        };
      } else {
        return { ...item };
      }
    });
  }
  return series;
};
// 鼠标经过图表
export function commonTooltip(params: any) {
  const { data, seriesName } = params;
  if (!data) return '';
  let pointHtmlString = '';
  if (Array.isArray(data)) {
    pointHtmlString = data
      .map((it) => {
        const new_number = formatNumber(it.value);
        const new_value = money2Thousandth(new_number) || new_number;
        return `<div style="color:#fff;font-size:14px;">
        <span>${it.name}：${new_value}</span>
        <span>${it.value > 10000 ? '万' : ''}</span>
      </div>`;
      })
      .join('');
  } else {
    const name = data.name || '-';
    const value = data.value || '0';
    const new_number = formatNumber(value);
    const new_value = money2Thousandth(new_number) || new_number;
    pointHtmlString = `<div style="color:#fff;font-size:14px;">
    <span>${name}：${new_value}</span>
    <span>${value > 10000 ? '万' : ''}</span>

    </div>`;
  }

  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;">' +
    '<div style="display:flex;align-items:center;height:40px;padding-right: 5px;">' +
    '<div style="width:4px;height:18px;background:#008AFF"></div>' +
    '<div style="width:100%">' +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    seriesName +
    '</span>' +
    '</div>' +
    '</div>' +
    '<div style="padding:0 10px 10px 10px;">' +
    pointHtmlString +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 地图车辆图标
export const getPlateNumberObj = (icon?: string) => {
  let imgSrc = `image://${IMAGE_PATH}/screen/icon04_zzc.png`;
  if (icon) {
    imgSrc = `image://${IMAGE_PATH}/screen/${icon}`;
  }
  const obj = {
    symbolSize: [25, 15], // 散点大小
    symbolOffset: [0, '-50%'],
    symbol: imgSrc, // 自定义散点样式
    itemStyle: {
      opacity: 1, // 设置透明度为1（不透明）
    },
    zlevel: 5,
    label: {
      show: true,
      color: '#fff',
      fontSize: 14,
      backgroundColor: 'rgba(0, 25, 52, 0.7)',
      borderRadius: 2,
      padding: [3, 5],
      offset: [54, 0],
      formatter: (params: any) => {
        return params.name;
      },
    },
  };
  return obj;
};
// 判断是否食品角色
export const isFoodRole = () => {
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  const rolesList = currentUser.roles || [];
  // 是否冷链角色
  const coldChainRoles = ['SPLLDDJSLQ', 'SFWDGLY', 'SPLLDDJSXY'];
  // 判断rolesList中是否有roleKey等于coldChainRoles中的元素(食品业务版本再做)
  const isColdChain = rolesList.some((item) => coldChainRoles.includes(item.roleKey));
  return isColdChain;
};
