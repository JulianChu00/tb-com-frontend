/*
 * @fileTile:
 * @Description::
 * @Autor: zsf
 * @Date: 2024-04-24 10:27:07
 * @LastEditTime: 2024-05-11 16:43:51
 */
import 'echarts-extension-amap';

import _ from 'lodash';
import { IMAGE_PATH } from '@/utils/common';
import moment from 'moment';
// 车牌号显示 苏A•12345
// amap地图参数
export const mapParams = {
  zoom: 8,
  center: [117.2461, 32.0361],
  coordinates: [],
  name:''
};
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
    '<div style="backdrop-filter: blur(2.16px);height:280px;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;padding:20px;">' +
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
  const toCnt=params.data.toCnt||0;
  const fromCnt=params.data.fromCnt||0;
  const weigh=params.data.weigh||0;
  let pointHtmlString = params.fromList
    .map((it) => {
      return `<div>
  <img src="${IMAGE_PATH}/screen/point.png" style="width: 8px;margin-top:-3px "/>
  <span>${it.unloading_farm_desc}</span>
  </div>`;
    })
    .join('');
  let imgHtmlStr = `<img src="${IMAGE_PATH}/screen/dingwei.png" style="width:20px;height:20px;margin-top:-3px" />`;
  let tipHtml = '';
  tipHtml =
    '<div style="backdrop-filter: blur(2.16px);width:284px;height:auto;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;padding:20px 15px;">' +
    '<div style="width:100%;height:40px;border-radius:8px">' +
    imgHtmlStr +
    '<span style="margin-left:5px;color:#fff;font-size:16px;">' +
    params.factoryName +
    '</span>' +
    '</div>' +
    '<div style="width:100%;height:80px;color:#fff;border-radius:8px;background:rgba(255,255,255,0.2);display:flex;align-items:center;padding:0 14px">' +
    '<div>' +
    params.factoryName +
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
    toCnt +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '此处出发车辆：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    fromCnt +
    '</span>' +
    '</div>' +
    '<div style="color:#fff;font-size:14px;">' +
    '<i style="display:inline-block;width:6px;height:6px;background:#4AB5FF;border-radius:3px;margin:0 8px">' +
    '</i>' +
    '装货总量(吨)：' +
    '<span style="color:#11E2E2;margin:0 6px;font-size:18px;">' +
    weigh +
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
    '',
  );
  const endPoint = _.get(
    params,
    'data.endPoint',
    ' ',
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
    '<div style="backdrop-filter: blur(2.16px);width:400px;height:auto;background:rgba(0, 25, 52, 0.5);border:1px solid #0071D1;border-radius:8px;padding:20px 15px;">' +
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
