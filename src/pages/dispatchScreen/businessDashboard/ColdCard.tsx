/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-07-09 14:14:54
 * @LastEditTime: 2024-07-12 11:15:33
 */
import moment from 'moment';
import TopCard from '../components/TopCard';
import styles from './index.less';

export default function ColdCard(props: any) {
   
  const { showTop, isManager ,cardData} = props;
  return (
    <div className={styles.contentTop2} style={{ display: showTop ? 'flex' : 'none' }}>
      <TopCard
        isManager={isManager}
        title="总车次"
        number={cardData?.cntCar||0}
        icon="icon01_zyd.png"
        color="#EFB440"
        toolTip='查询范围内所有车辆运单数=MES装运单'
      />
      <TopCard
        isManager={isManager}
        title="总里程(KM)"
        number={cardData?.mileage||0}
        icon="icon01_zyd.png"
        color="#EFB440"
        toolTip='每个运单的里程（工厂到最后一个客户）之和'

      />
      <TopCard
        isManager={isManager}
        title="总订单数"
        number={cardData?.cntOrder||0}
        icon="icon01_zyd.png"
        color="#EFB440"
        toolTip='查询范围内销售订单总和=MES销售单数'

      />
      <TopCard
        isManager={isManager}
        title="总货量(吨)"
        number={cardData?.weight||0}
        icon="icon01_zyd.png"
        color="#EFB440"
        toolTip='每个运单的货物重量之和'

      />
      <TopCard
        isManager={isManager}
        title="客户数"
        number={cardData?.cntCustomer||0}
        icon="icon01_zyd.png"
        color="#EFB440"
        toolTip='查询范围内销售单中客户数量（去重）'

      />
    </div>
  );
}
