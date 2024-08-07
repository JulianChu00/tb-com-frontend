/*
 * @fileTile:
 * @Description: 运费总金额
 * @Autor: zsf
 * @Date: 2024-05-06 13:43:24
 * @LastEditTime: 2024-08-07 15:11:10
 */
import React, { useEffect, useRef } from 'react';
import styles from './grossFreight.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { formatNumber, money2Thousandth } from '@/utils/utils';
import { Loading } from '@/components/Loading';
import { commonTooltip } from '../common';
import classNames from 'classnames';
import { IMAGE_PATH } from '@/utils/common';

export default function GrossFreight(props: any) {
  const { freightAmountList, loading, activeTab } = props;
  const new_number = formatNumber(freightAmountList?.total || 0);
  const dataList = freightAmountList?.list || [];
  const grossFreightRef = useRef(null);
  const chartInstance = useRef(null);
  const colorList = [
    '#FDB103',
    '#19CEB3',
    '#5B8FF9',
    '#17C6FD',
    '#9972F7',
    '#6FE7FF',
    '#FFA514',
    '#0095FF',
    '#CA6DFF',
    '#00FFBF',
  ];
  const initCharts = () => {
    if (!grossFreightRef.current) return;
    chartInstance.current = echarts.init(grossFreightRef.current);
    chartInstance.current.clear();
    const option = {
      color: colorList,
      title: {
        show: false,
        textStyle: {
          color: '#07EEFF',
          fontSize: 20,
          align: 'center',
        },
        bottom: '10',
        left: '10%',
      },
      tooltip: {
        show: true,
        padding: 0,
        backgroundColor: 'rgba(0, 25, 52, 0.5)',
        borderColor: '#0071D1',
        borderWidth: 0,
        textStyle: {
          color: '#fff',
        },
        formatter: (params: any) => {
          return commonTooltip(params);
        },
      },
      legend: {
        show: Array.isArray(dataList) && dataList.length ? true : false,
        orient: 'vertical',
        right: 10,
        top: 'middle',
        itemWidth: 6,
        itemHeight: 6,
        itemStyle: {
          borderRadius: 3,
        },
        textStyle: {
          color: '#fff',
          fontSize: 14,
        },
        icon: 'circle',
        formatter: (name) => {
          if (dataList.length) {
            const item = dataList.filter((item) => item.name === name)[0];
            const number = item.value ? formatNumber(Number(item.value.toFixed(2))) : 0;
            return `${name}：${money2Thousandth(number) || number}${
              item.value > 10000 ? '万' : ''
            }`;
          }
          return '';
        },
      },
      toolbox: {
        show: false,
      },
      series: [
        {
          name: '运费总金额',
          type: 'pie',
          radius: [20, 75],
          center: ['20%', '50%'],
          roseType: 'radius',
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: false,
            },
          },
          labelLine: {
            normal: {
              show: false,
            },
            emphasis: {
              show: false,
            },
          },
          data: dataList,
        },
      ],
    };

    option && chartInstance.current.setOption(option);
  };
  useEffect(() => {
    if (loading) return;
    initCharts();

    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [dataList, loading]);
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  return (
    <div
      className={classNames({
        [styles.feedLeftTopContent]: true,
        [styles.feedLeftTop]: activeTab !== 'food',
        [styles.foodLeftTopContent]: activeTab === 'food',
      })}
    >
      <BoxHeader title="运费总金额(元)" />

      {loading ? (
        <div className={styles.feedLeftTopWarp}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : new_number ? (
        <div className={styles.feedLeftTopWarp} ref={grossFreightRef}></div>
      ) : (
        <NoData />
      )}
      {new_number ? (
        <div className={styles.pieTitle}>
          总金额：
          <span className={styles.pieTitleNum}>
            {money2Thousandth(new_number) || new_number}
            {freightAmountList?.total > 10000 ? (
              <span className={styles.pieTitleUnit}>万</span>
            ) : (
              ''
            )}
          </span>
        </div>
      ) : (
        ''
      )}
    </div>
  );
}
function NoData() {
  return (
    <div className={styles.nodataBox}>
      <img src={`${IMAGE_PATH}/screen/nodata.png`} />
      <span>暂无数据</span>
    </div>
  );
}
