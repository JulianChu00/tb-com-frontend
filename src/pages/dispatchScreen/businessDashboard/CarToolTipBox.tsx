import React, { useState } from 'react';
import styles from './carToolBox.less';
import { IMAGE_PATH } from '@/utils/common';
import _ from 'lodash';
import moment from 'moment';
import { openNewRoute } from '@/utils/utils';
export default function CarToolTipBox(props: any) {
  const { carToolXY, setCarToolXY, carTooltipData } = props;
  const {
    naviagtionMileage,
    settleMileage,
    weight,
    deliveryDate,
    plateNumber,
    startPoint,
    endPoint,
    orderTypeDesc,
    transportOrderNo,
    carrierName,
    driverName,
    telephone,
    gpsAlarm,
    stopTime,
    standardMileage,
    mileage,
    carTypeDesc,
    temp1,
    temp2,
    temp3,
    goodsList

  } = carTooltipData;
  const new_naviagtionMileage = naviagtionMileage ? Number(naviagtionMileage).toFixed(2) : '暂无';
  const new_mileage = mileage ? Number(mileage).toFixed(2) : '暂无';
  const new_settleMileage = settleMileage ? Number(settleMileage).toFixed(2) : '暂无';
  const new_weight = weight ? weight.toFixed(2) : '暂无';
  const new_deliveryDate = deliveryDate ? moment(deliveryDate).format('YYYY-MM-DD HH:mm') : '';

  const endPointList = [endPoint];
  //   生成一个长度为5的数组
  const onMouseLeave = () => {
    setCarToolXY({
      left: 0,
      top: 0,
    });
  };
  const handleGoDetail = () => {
    if (orderTypeDesc === '食品') {
      openNewRoute(`/#/logistics/coldTransportOrder/list?salesOrderNo=${transportOrderNo}`);
    } else {
      openNewRoute(
        `/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${transportOrderNo}&from=transportOrder`,
      );
    }
  };

  return (
    <div
      className={styles.carToolBox}
      style={{ left: carToolXY.left, top: carToolXY.top }}
      onMouseLeave={onMouseLeave}
    >
      {gpsAlarm ? <div className={styles.carToolBoxTag}>{gpsAlarm}</div> : ''}
      <div className={styles.carToolBoxHeader}>
        <div className={styles.carToolBoxHeaderLine}></div>
        <div className={styles.carToolBoxHeaderText}>
          <img src={`${IMAGE_PATH}/screen/chel.png`} />
          <span className={styles.plateNumber}>{plateNumber}</span>
          <span className={styles.stopTime}>已停车{stopTime}min</span>
        </div>
      </div>
      <div className={styles.carToolBoxContent}>
        <div className={styles.fromListWarp}>
          <div className={styles.fromListWarpLeft}>{startPoint}</div>
          <div className={styles.fromListWarpMiddle}>
            <div></div>
          </div>
          <div className={styles.formListWarpRight}>
            {endPointList.map((item) => {
              return (
                <div>
                  <img src={`${IMAGE_PATH}/screen/point.png`} className={styles.localImg} />
                  <span>{item}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className={styles.driverBox}>
          <div className={styles.driverLeftWarp}>
            <div>
              <img src={`${IMAGE_PATH}/screen/headerImg.png`} style={{ width: 40, height: 40 }} />
            </div>
            <div className={styles.driverNameBox}>
              <div className={styles.driverName}>{driverName}</div>
              <div>{telephone}</div>
            </div>
          </div>
          {/* <div className={styles.driverRightWarp}>
            <div>
              {arr.map((item, index) => {
                return (
                  <img
                    onClick={() => {
                      setRateLevel(index + 1);
                    }}
                    src={
                      rateLevel > index
                        ? `${IMAGE_PATH}/screen/starSelect.png`
                        : `${IMAGE_PATH}/screen/star.png`
                    }
                    className={styles.rateStar}
                  />
                );
              })}
            </div>
            <div className={styles.rateText}>很满意</div>
          </div> */}
        </div>
        <div className={styles.listWarp}>
          <div>
            <i></i>
            <span>承运商：</span>
            <span className={styles.listValue} title={carrierName}>
              {carrierName}
            </span>
          </div>
          <div>
            <i></i>
            <span>类型：</span>
            <span className={styles.listValue}>
              {orderTypeDesc === '食品' ? carTypeDesc : orderTypeDesc}
            </span>
          </div>
          {orderTypeDesc === '食品' ? (
            <>
              <div>
                <i></i>
                <span>温度1：</span>
                <span className={styles.listValue}>{temp1}</span>
              </div>
              <div>
                <i></i>
                <span>温度2：</span>
                <span className={styles.listValue}>{temp2}</span>
              </div>
              <div>
                <i></i>
                <span>温度3：</span>
                <span className={styles.listValue}>{temp3}</span>
              </div>
            </>
          ) : (
            ''
          )}
          <div>
            <i></i>
            <span>导航里程(km)：</span>
            <span className={styles.listValue}>{new_naviagtionMileage}</span>
          </div>
          <div>
            <i></i>
            <span>行驶里程(km)：</span>
            {/* 饲料取值new_mileage */}
            <span className={styles.listValue}>
              {orderTypeDesc === '饲料' ? new_mileage : new_settleMileage}
            </span>
          </div>
          {/* 饲料单据 */}
          {orderTypeDesc === '饲料' ? (
            <div>
              <i></i>
              <span>标准运距：</span>
              <span className={styles.listValue}>{standardMileage}</span>
            </div>
          ) : (
            ''
          )}

          <div>
            <i></i>
            <span>货物/重量：</span>
            <span className={styles.listValue}>
              {
                 Array.isArray(goodsList) && goodsList.length > 0
                 ? goodsList
                     .map((it) => {
                       return <span>【{it.goodsType}】/{it.weight}kg</span>;
                     }):''
              }
            </span>
          </div>
          <div>
            <i></i>
            <span>预计到达时间：</span>
            <span className={styles.listValue}>{new_deliveryDate}</span>
          </div>
          <div className={styles.previewDetail} onClick={handleGoDetail}>
            查看详情{'>'}
          </div>
        </div>
      </div>
    </div>
  );
}
