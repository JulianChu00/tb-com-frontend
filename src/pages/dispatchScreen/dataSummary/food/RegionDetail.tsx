/*
 * @fileTile:
 * @Description: 月度各大区发运数据明细
 * @Autor: zsf
 * @Date: 2024-07-11 11:24:13
 * @LastEditTime: 2024-07-22 13:20:23
 */
import React, { useRef, useEffect, useState } from 'react';
import styles from '../dataSummary.less';
import * as echarts from 'echarts';
import { getFoodMonthDeptTransportDetail } from '@/services/Screen';
import moment from 'moment';
import { message } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { Loading } from '@/components/Loading';

const colorList = ['#00FFBF', '#0095FF', '#FFA514', '#CA6DFF', '#003BFF'];

export default function RegionDetail(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;

  const RegionDetailRef = useRef(null);
  const chartInstance = useRef(null);
  const [loading, setLoading] = useState(true);
  const [dataList, setDataList] = useState([]);
  const queryFoodMonthDeptTransportDetail = () => {
    setLoading(true);

    getFoodMonthDeptTransportDetail({
      startMonth: moment(currentMonth).format('YYYY-MM'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code == 200) {
        const data = res.data || [];
        setDataList(data);

        // 车型数据
        const legendData = data.map((item) => item.car_type_desc) || [];
        // 取出大区集合
        const detail = data.length ? data[0].detail : [];
        const regionData = detail.map((item) => item.dept_name);
        const dataList = data.map((item, index) => {
          return {
            name: item.car_type_desc,
            type: 'bar',
            tooltip: {
              valueFormatter: function (value) {
                return value + '辆';
              },
            },
            barWidth: 16,
            itemStyle: {
              color: colorList[index],
              borderRadius: 2,
            },
            label: {
              show: true,
              formatter: function (data) {
                return data.value > 0 ? data.value : '';
              },
              position: 'top',
              color: '#fff',
            },
            data: Array.isArray(item.detail) ? item.detail.map((item) => item.cnt) : [],
          };
        });
        setLoading(false);

        if (data.length) {
          initCharts(legendData, regionData, dataList);
        }
      } else {
        message.error(res.msg || '月度各大区发运数据明细');
        setLoading(false);

        initCharts([], [], []);
      }
    });
  };
  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryFoodMonthDeptTransportDetail();
    }
  }, [isOpenDatePanel, deptNoStr, currentMonth]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryFoodMonthDeptTransportDetail();
    }
  }, [refreshFlag]);

  const initCharts = (legendData: any, regionData: any, dataList: any) => {
    chartInstance.current = echarts.init(RegionDetailRef.current);
    chartInstance.current.clear();
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        top: '25%',
        bottom: '10%',
      },
      legend: {
        data: legendData,
        itemWidth: 12,
        itemHeight: 10,
        textStyle: {
          color: '#fff',
          fontSize: 12,
        },
        borderRadius: 0,
        top: 20,
      },
      xAxis: [
        {
          type: 'category',
          data: regionData,
          axisPointer: {
            type: 'line',
          },
          color: '#59588D',
          axisLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
          axisLabel: {
            color: '#fff',
            interval: 0,
            textStyle: {
              fontSize: 9,
            },
            lineHeight: 10,
            formatter: function (value: string) {
              // 用\n替换-
              const new_value = value.replace('-', '\n');
              return new_value.split(' ').join('\n');
            },
          },
        },
      ],
      yAxis: [
        {
          name: '(辆)',
          nameTextStyle: {
            color: 'rgba(255,255,255,0.8)',
          },
          axisLabel: {
            color: '#E8E8E8',
          },
          axisLine: {
            show: false,
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
        },
      ],
      series: dataList,
    };
    option && chartInstance.current.setOption(option);
    chartInstance.current.resize();
  };
  return (
    <div className={styles.regionDetailWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度各大区发运数据明细</div>
      </div>
      {loading ? (
        <div className={styles.regionDetailContent}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : !dataList.length ? (
        <NoData />
      ) : (
        <div className={styles.regionDetailContent} ref={RegionDetailRef}></div>
      )}
    </div>
  );
}
function NoData(props: any) {
  return (
    <div className={styles.regionDetailContent}>
      <img src={`${IMAGE_PATH}/screen/nodata.png`} />
      <span>暂无数据</span>
    </div>
  );
}
