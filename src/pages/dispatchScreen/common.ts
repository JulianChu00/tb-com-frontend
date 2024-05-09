/*
 * @fileTile:
 * @Description::
 * @Autor: zsf
 * @Date: 2024-04-24 10:27:07
 * @LastEditTime: 2024-05-09 11:30:44
 */
import _ from 'lodash';
import { IMAGE_PATH } from '@/utils/common';
import moment from 'moment';
// 车牌号显示 苏A•12345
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
  const provinceName = _.get(params, 'data.area', '');
  const new_carrierNum = carrierNum || '暂无';
  const new_carNum = carNum || '暂无';
  const new_onlineVehicle = onlineVehicle || '暂无';
  const new_availableVehicle = availableVehicle > 0 ? availableVehicle : '暂无';
  const new_completedTransport = completedTransport || '暂无';
  const new_totalMileage = totalMileage ? totalMileage.toFixed(2) : '暂无';
  const new_totalWarnTimes = totalWarnTimes || '暂无';

  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);width:217px;height:280px;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:4px;padding:20px;">' +
    '<div style="width:100%;height:30px;line-height:30px;border-radius:8px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    provinceName +
    '<span>省运力情况</span>' +
    '</span>' +
    '</div>' +
    '<div style="line-height:28px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '承运商数量:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_carrierNum +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '车辆数量:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_carNum +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '可用车辆:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_availableVehicle +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '在途车辆:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_onlineVehicle +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '已完成运单:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_completedTransport +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '总里程(KM):' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_totalMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '总报警次数:' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_totalWarnTimes +
    '</span>' +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 鼠标经过地图上的车辆tooltip
export function vehicleTooltip(params: any) {
  const pointData = ['蚌埠一场', '蚌埠二场', '蚌埠三场'];
  let pointHtmlString = pointData
    .map((it) => {
      return `<div>
  <img src="${IMAGE_PATH}/screen/point.png" style="width: 8px;margin-top:-3px "/>
  <span>${it}</span>
  </div>`;
    })
    .join('');
  let imgHtmlStr = `<img src="${IMAGE_PATH}/screen/dingwei.png" style="width:20px;height:20px;margin-top:-3px" />`;
  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);width:284px;height:auto;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:4px;padding:20px 15px;">' +
    '<div style="width:100%;height:40px;border-radius:8px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    params.name +
    '</span>' +
    '</div>' +
    '<div style="width:100%;height:80px;color:#fff;border-radius:8px;background:rgba(255,255,255,0.2);display:flex;align-items:center;padding:0 14px">' +
    '<div>' +
    '蚌埠' +
    '</div>' +
    '<div style="position:relative;width:25px;height:2px;background:#4AB5FF;margin:0 5px">' +
    '<div style="position:absolute;top:-3px;right:0;width:6px;height:2px;background:#4AB5FF;transform:rotate(45deg)"></div>' +
    '</div>' +
    '<div>' +
    pointHtmlString +
    '</div>' +
    '</div>' +
    '<div style="line-height:28px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '前往此处车辆：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    23 +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '此处出发车辆：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    23 +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '装货总量(吨)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    23 +
    '</span>' +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 鼠标经过地图上的轨迹tooltip
export function trackTooltip(params: any) {
  const { data } = params;
  const { naviagtionMileage, settleMileage, weight, deliveryDate } = data;
  const plateNumber = _.get(params, 'data.plateNumber', '暂无车牌号');
  const startPoint = _.get(
    params,
    'data.startPoint',
    '黄冈市黄梅县发展一路与振兴大道交叉路口往西南约210米',
  );
  const endPoint = _.get(
    params,
    'data.endPoint',
    ' 湖北省黄冈市蕲春县湖北省黄冈市蕲春县青石镇文楼村',
  );
  const new_naviagtionMileage = naviagtionMileage ? naviagtionMileage.toFixed(2) : '暂无';
  const orderTypeDesc = _.get(params, 'data.orderTypeDesc', '');
  const new_settleMileage = settleMileage ? settleMileage.toFixed(2) : '暂无';
  const new_weight = weight ? weight.toFixed(2) : '暂无';
  const new_deliveryDate = deliveryDate ? moment(deliveryDate).format('YYYY/MM/DD HH:mm') : '';

  const pointData = [endPoint];
  let pointHtmlString = pointData
    .map((it) => {
      return `<div style="white-space: break-spaces;display:flex;align-items:center;">
  <img src="${IMAGE_PATH}/screen/point.png" style="width: 8px;margin-top:-3px "/>
  <span>${it}</span>
  </div>`;
    })
    .join('');
  let imgHtmlStr = `<img src="${IMAGE_PATH}/screen/dingwei.png" style="width:20px;height:20px;margin-top:-3px" />`;
  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);width:400px;height:auto;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:4px;padding:20px 15px;">' +
    '<div style="width:100%;height:40px;border-radius:8px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    plateNumber +
    '</span>' +
    '</div>' +
    '<div style="width:100%;padding:5px;color:#fff;border-radius:8px;background:rgba(255,255,255,0.3);backdrop-filter:blur(8.16px);display:flex;align-items:center;padding:0 14px">' +
    '<div style="width: calc((100% - 25px) / 2);white-space: break-spaces;">' +
    startPoint +
    '</div>' +
    '<div style="position:relative;width:25px;height:2px;background:#4AB5FF;margin:0 5px">' +
    '<div style="position:absolute;top:-3px;right:0;width:6px;height:2px;background:#4AB5FF;transform:rotate(45deg)"></div>' +
    '</div>' +
    '<div>' +
    pointHtmlString +
    '</div>' +
    '</div>' +
    '<div style="line-height:28px;">' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '导航里程(km)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_naviagtionMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '行驶里程(km)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_settleMileage +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '货物/重量：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    orderTypeDesc +
    '/' +
    new_weight +
    '吨' +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '预计到达时间：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    new_deliveryDate +
    '</span>' +
    '</div>' +
    '</div>' +
    '</div>';
  return tipHtml;
}
// 当前日期
export const currentDate = moment().format('M月D日');

// bmap
const data = [
  { name: '海门', value: 50 },
  { name: '鄂尔多斯', value: 89 },
  { name: '招远', value: 67 },
  { name: '舟山', value: 58 },
  { name: '齐齐哈尔', value: 90 },
  { name: '盐城', value: 67 },
  { name: '赤峰', value: 45 },
  { name: '青岛', value: 130 },
  { name: '乳山', value: 80 },
  { name: '金昌', value: 67 },
  { name: '泉州', value: 69 },
];
const geoCoordMap = {
  海门: [121.15, 31.89],
  鄂尔多斯: [109.781327, 39.608266],
  招远: [120.38, 37.35],
  舟山: [122.207216, 29.985295],
  齐齐哈尔: [123.97, 47.33],
  盐城: [120.13, 33.38],
  赤峰: [118.87, 42.28],
  青岛: [120.33, 36.07],
  乳山: [121.52, 36.89],
  金昌: [102.188043, 38.520089],
  泉州: [118.58, 24.93],
};
const convertData = function (data) {
  var res = [];
  for (var i = 0; i < data.length; i++) {
    var geoCoord = geoCoordMap[data[i].name];
    if (geoCoord) {
      res.push({
        name: data[i].name,
        value: geoCoord.concat(data[i].value),
      });
    }
  }
  return res;
};
export const BampOption = {
  title: {
    text: '全国主要城市空气质量 - 百度地图',
    subtext: 'data from PM25.in',
    sublink: 'http://www.pm25.in',
    left: 'center',
  },
  tooltip: {
    trigger: 'item',
  },
  amap: {
    center: [104.114129, 37.550339],
    zoom: 5,
    roam: true,
    // mapStyle: {
    //   styleJson: [
    //     {
    //       featureType: 'water',
    //       elementType: 'all',
    //       stylers: {
    //         color: '#d1d1d1',
    //       },
    //     },
    //     {
    //       featureType: 'land',
    //       elementType: 'all',
    //       stylers: {
    //         color: '#f3f3f3',
    //       },
    //     },
    //     {
    //       featureType: 'railway',
    //       elementType: 'all',
    //       stylers: {
    //         visibility: 'off',
    //       },
    //     },
    //     {
    //       featureType: 'highway',
    //       elementType: 'all',
    //       stylers: {
    //         color: '#fdfdfd',
    //       },
    //     },
    //     {
    //       featureType: 'highway',
    //       elementType: 'labels',
    //       stylers: {
    //         visibility: 'off',
    //       },
    //     },
    //     {
    //       featureType: 'arterial',
    //       elementType: 'geometry',
    //       stylers: {
    //         color: '#fefefe',
    //       },
    //     },
    //     {
    //       featureType: 'arterial',
    //       elementType: 'geometry.fill',
    //       stylers: {
    //         color: '#fefefe',
    //       },
    //     },
    //     {
    //       featureType: 'poi',
    //       elementType: 'all',
    //       stylers: {
    //         visibility: 'off',
    //       },
    //     },
    //     {
    //       featureType: 'green',
    //       elementType: 'all',
    //       stylers: {
    //         visibility: 'off',
    //       },
    //     },
    //     {
    //       featureType: 'subway',
    //       elementType: 'all',
    //       stylers: {
    //         visibility: 'off',
    //       },
    //     },
    //     {
    //       featureType: 'manmade',
    //       elementType: 'all',
    //       stylers: {
    //         color: '#d1d1d1',
    //       },
    //     },
    //     {
    //       featureType: 'local',
    //       elementType: 'all',
    //       stylers: {
    //         color: '#d1d1d1',
    //       },
    //     },
    //     {
    //       featureType: 'arterial',
    //       elementType: 'labels',
    //       stylers: {
    //         visibility: 'off',
    //       },
    //     },
    //     {
    //       featureType: 'boundary',
    //       elementType: 'all',
    //       stylers: {
    //         color: '#fefefe',
    //       },
    //     },
    //     {
    //       featureType: 'building',
    //       elementType: 'all',
    //       stylers: {
    //         color: '#d1d1d1',
    //       },
    //     },
    //     {
    //       featureType: 'label',
    //       elementType: 'labels.text.fill',
    //       stylers: {
    //         color: '#999999',
    //       },
    //     },
    //   ],
    // },
  },
  series: [
    {
      type: 'map',
      map: 'china',
      label: {
          show: true, // 显示标签
          color: 'red' // 文字颜色
      },
      data: [
          {name: '北京', value: 100},
          {name: '上海', value: 200}
          // 更多数据...
      ]
  },
    {
      name: 'pm2.5',
      type: 'scatter',
      coordinateSystem: 'bmap',
      data: convertData(data),
      symbolSize: function (val) {
        return val[2] / 10;
      },
      encode: {
        value: 2,
      },
      label: {
        formatter: '{b}',
        position: 'right',
        show: false,
      },
      emphasis: {
        label: {
          show: true,
        },
      },
    },
    {
      name: 'Top 5',
      type: 'effectScatter',
      coordinateSystem: 'bmap',
      data: convertData(
        data
          .sort(function (a, b) {
            return b.value - a.value;
          })
          .slice(0, 6),
      ),
      symbolSize: function (val) {
        return val[2] / 10;
      },
      encode: {
        value: 2,
      },
      showEffectOn: 'render',
      rippleEffect: {
        brushType: 'stroke',
      },
      label: {
        formatter: '{b}',
        position: 'right',
        show: true,
      },
      itemStyle: {
        shadowBlur: 10,
        shadowColor: '#333',
      },
      emphasis: {
        scale: true,
      },
      zlevel: 1,
    },
  ],
};
