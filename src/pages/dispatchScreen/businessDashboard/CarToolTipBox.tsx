import React, { useState } from 'react';
import styles from './carToolBox.less';
import { IMAGE_PATH } from '@/utils/common';
export default function CarToolTipBox(props: any) {
  const { carToolXY, setCarToolXY } = props;
  const [rateLevel, setRateLevel] = useState(0);
  //   生成一个长度为5的数组
  const arr = Array.from(Array(5));
  const onMouseLeave = () => {
    setCarToolXY({
      left: 0,
      top: 0,
    });
  };

  return (
    <div
      className={styles.carToolBox}
      style={{ left: carToolXY.left, top: carToolXY.top }}
      onMouseLeave={onMouseLeave}
    >
      <div className={styles.carToolBoxTag}>路线偏移报警</div>
      <div className={styles.carToolBoxHeader}>
        <div className={styles.carToolBoxHeaderLine}></div>
        <div className={styles.carToolBoxHeaderText}>
          <img src={`${IMAGE_PATH}/screen/chel.png`} />
          <span>车牌号事实上</span>
        </div>
      </div>
      <div className={styles.carToolBoxContent}>
        <div className={styles.fromListWarp}>
          <div className={styles.fromListWarpLeft}>蚌埠天邦饲料科技有限公司</div>
          <div className={styles.fromListWarpMiddle}>
            <div></div>
          </div>
          <div className={styles.formListWarpRight}>
            <div>
              <img src={`${IMAGE_PATH}/screen/point.png`} />
              <span>111</span>
            </div>
          </div>
        </div>
        <div className={styles.driverBox}>
          <div className={styles.driverLeftWarp}>
            <div>
              <img src={`${IMAGE_PATH}/screen/headerImg.png`} style={{ width: 40, height: 40 }} />
            </div>
            <div className={styles.driverNameBox}>
              <div className={styles.driverName}>张三</div>
              <div>16562783232</div>
            </div>
          </div>
          <div className={styles.driverRightWarp}>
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
          </div>
        </div>
        <div className={styles.listWarp}>
          <div>
            <i></i>
            <span>承运商</span>
            <span className={styles.listValue}>hshshdhjsdhjahda</span>
          </div>
          <div>
            <i></i>
            <span>类型</span>
            <span className={styles.listValue}>hshshdhjsdhjahda</span>
          </div>
          <div>
            <i></i>
            <span>司机姓名/联系方式</span>
            <span className={styles.listValue}>hshshdhjsdhjahda</span>
          </div>
          <div>
            <i></i>
            <span>导航里程</span>
            <span className={styles.listValue}>hshshdhjsdhjahda</span>
          </div>
          <div>
            <i></i>
            <span>行驶里程</span>
            <span className={styles.listValue}>hshshdhjsdhjahda</span>
          </div>
          <div>
            <i></i>
            <span>猪只重量（吨）</span>
            <span className={styles.listValue}>hshshdhjsdhjahda</span>
          </div>
          <div>
            <i></i>
            <span>预计到达时间</span>
            <span className={styles.listValue}>hshshdhjsdhjahda</span>
          </div>
          <div className={styles.previewDetail}>查看详情{'>'}</div>
        </div>
      </div>
    </div>
  );
}
