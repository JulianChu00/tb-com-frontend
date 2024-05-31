/*
 * @fileTile:
 * @Description: 运费总金额
 * @Autor: zsf
 * @Date: 2024-05-06 13:43:24
 * @LastEditTime: 2024-05-31 13:47:23
 */
import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { Col, Row } from 'antd';
import { formatNumber, money2Thousandth } from '@/utils/utils';

// const dataList = [
//   { value:  28580.72, name: 'rose 1' },
//   { value: 7565.83, name: 'rose 2' },
//   { value: 28, name: 'rose 3' },
//   { value: 22, name: 'rose 4' },
//   { value: 20, name: 'rose 5' },
//   { value: 15, name: 'rose 6' },
//   { value: 12, name: 'rose 7' },
//   { value: 10, name: 'rose 8' },
// ];
export default function GrossFreight(props: any) {
  const { freightAmountList } = props;
  const dataList = freightAmountList?.list || [];
  const new_number = formatNumber(freightAmountList?.total || 0);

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
    chartInstance.current = echarts.init(grossFreightRef.current);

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
        // trigger: 'item',
        // formatter: '{a} <br/>{b} : {c} ({d}%)',
      },
      legend: {
        // show: false,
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
    initCharts();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [dataList]);
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };

  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="运费总金额(元)" />
      <div className={styles.feedLeftTopWarp} ref={grossFreightRef}>
        {/* <div className={styles.pieChartLegend}>
          {dataList.map((item: any, index: number) => {
            const number = item.value ? formatNumber(Number(item.value.toFixed(2))) : 0;
            return (
              <Row className={styles.legendItem} key={index}>
                <Col span={2}>
                  <span
                    className={styles.statusPot}
                    style={{ background: colorList[index] }}
                  ></span>
                </Col>
                <Col span={14}>{item.name}</Col>
                <Col span={8}>
                  {money2Thousandth(number) || number}
                  {item.value > 10000 ? <span className={styles.pieTitleUnit}>万</span> : ''}
                </Col>
              </Row>
            );
          })}
        </div> */}
      </div>
      <div className={styles.pieTitle}>
        总金额：
        <span className={styles.pieTitleNum}>
          {money2Thousandth(new_number) || new_number}
          {freightAmountList?.total > 10000 ? <span className={styles.pieTitleUnit}>万</span> : ''}
        </span>
      </div>
    </div>
  );
}
