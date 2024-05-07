/*
 * @fileTile: 
 * @Description: 分类柱状图
 * @Autor: zsf
 * @Date: 2024-05-07 09:48:45
 * @LastEditTime: 2024-05-07 09:50:52
 */
import React, { useEffect, useRef } from 'react'
import * as echarts from 'echarts';

export default function ClassificationBarChart() {
    const classificationBarChartRef = useRef(null);
    const chartInstance = useRef(null);
    const initCharts = () => {
      chartInstance.current = echarts.init(classificationBarChartRef.current);
  
      const option = {
        grid: {
          top: '7%',
          right: '3%',
          left: '10%',
          bottom: '30%',
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
            textStyle: {
              color: '#fff',
            },
          },
        },
        legend: {
          bottom:0,
          itemWidth: 12,
          itemHeight: 10,
          textStyle: {
            color: '#fff',
          },
        },
  
        calculable: true,
        xAxis: [
          {
            type: 'category',
            color: '#59588D',
  
            axisPointer: {
              type: 'line',
            },
            axisLine: {
              lineStyle: {
                color: '#272456',
              },
            },
            axisLabel: {
              color: '#fff',
              rotate: 30,
              textStyle: {
                fontSize: 10,
              },
            },
            data: [
              '安徽大区',
              '北京大区',
              '重庆大区',
              '福建大区',
              '江苏大区',
              '江西大区',
              '辽宁大区',
              '山东大区',
              '上海大区',
              '四川大区',
              '天津大区',
            ],
          },
        ],
        yAxis: [
          {
            type: 'value',
            splitLine: {
              lineStyle: {
                color: 'rgba(255,255,255,0.1)',
                type: 'dashed',
              },
            },
            axisLine: {
              lineStyle: {
                color: '#fff',
              },
            },
            axisTick: {
              show: false,
            },
            axisLabel: {
              interval: 0,
            },
            splitArea: {
              show: false,
            },
          },
        ],
  
        series: [
          {
            name: '正常',
            type: 'bar',
            stack: '总量',
            barMaxWidth: 35,
            barGap: '10%',
            itemStyle: {
              normal: {
                color: '#00FFD5',
                label: {
                  show: false,
                },
              },
            },
            data: [709, 1917, 2455, 2610, 1719, 1433, 1544, 3285, 5208, 3372, 2484, 4078],
          },
  
          {
            name: '途损',
            type: 'bar',
            stack: '总量',
            itemStyle: {
              normal: {
                color: '#FF6B6B',
                barBorderRadius: 0,
                label: {
                  show: false,
                },
              },
            },
            data: [327, 1776, 507, 1200, 800, 482, 204, 1390, 1001, 951, 381, 220],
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
      }, []);
    
      const resizeChart = () => {
        if (chartInstance.current) {
          chartInstance.current.resize();
        }
      };
  return (
    <div ref={classificationBarChartRef} style={{width:'100%',height:'100%'}}>ClassificationBarChart</div>
  )
}
