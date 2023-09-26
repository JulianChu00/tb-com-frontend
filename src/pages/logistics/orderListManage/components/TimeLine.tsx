import { Collapse, Empty, Space, Tooltip } from 'antd';
import { chunk, debounce, throttle } from 'lodash';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import styles from './timeLine.less';
const { Panel } = Collapse;
const data = [
  {
    id: 1,
    nodeName: '派单', // 节点名称
    nodeCode: '1', // 节点code
    date: '2023/09/21 14:20', // 日期时间
    carNo: '苏BV32J3', // 车牌号
    timeCost: 40, // 节点之间花费的时间（分钟）
    loadingFarm: '蚌埠饲料厂', // 装货场厂名称
    loadingFarmCode: '2586596', // 装货场厂code
    goods: '838(20吨)', // 货物信息
    unloadingFarm: '怀远服务部-张飞', // 卸货场名称
    unloadingFarmCode: '202894354', // 卸货场code
  },
  {
    id: 2,
    nodeName: '接单',
    nodeCode: '1',
    date: '2023/09/21 14:20',
    carNo: '苏BV32J3',
    timeCost: 40,
    loadingFarm: '蚌埠饲料厂',
    loadingFarmCode: '2586596',
    unloadingFarm: '怀远服务部-张飞',
    unloadingFarmCode: '202894354',
  },
  {
    id: 3,
    nodeName: '接单',
    nodeCode: '1',
    date: '2023/09/21 14:20',
    carNo: '苏BV32J3',
    timeCost: 40,
    loadingFarm: '蚌埠饲料厂',
    loadingFarmCode: '2586596',
    unloadingFarm: '怀远服务部-张飞',
    unloadingFarmCode: '202894354',
  },
  {
    id: 4,
    nodeName: '接单',
    nodeCode: '1',
    date: '2023/09/21 14:20',
    carNo: '苏BV32J3',
    timeCost: 40,
    loadingFarm: '蚌埠饲料厂',
    loadingFarmCode: '2586596',
    unloadingFarm: '怀远服务部-张飞',
    unloadingFarmCode: '202894354',
  },
  {
    id: 5,
    nodeName: '接单',
    nodeCode: '1',
    date: '2023/09/21 14:20',
    carNo: '苏BV32J3',
    timeCost: 40,
    loadingFarm: '蚌埠饲料厂',
    loadingFarmCode: '2586596',
    unloadingFarm: '怀远服务部-张飞',
    unloadingFarmCode: '202894354',
  },
  {
    id: 6,
    nodeName: '接单',
    nodeCode: '1',
    date: '2023/09/21 14:20',
    carNo: '苏BV32J3',
    timeCost: 40,
    loadingFarm: '蚌埠饲料厂',
    loadingFarmCode: '2586596',
    unloadingFarm: '怀远服务部-张飞',
    unloadingFarmCode: '202894354',
  },
];
const TimeLine: React.FC = ({ dataList }: any) => {
  const [nodeList, setNodeList] = useState([]);
  const [chunkNum, setChunkNum] = useState(0);
  const [itemNum, setItemNum] = useState(0);

  const setVisibleNumber = () => {
    const lineNum = (document.body.getBoundingClientRect().width - 32 - 32 - 32 - 164) / 120;
    const parsNum = Math.floor(lineNum);
    setItemNum(parsNum);
    // 先数据分块
    const newData = chunk(dataList, parsNum);
    setChunkNum(newData.length);
    // 再调整顺序
    const newList = newData.reduce((a, b, idx) => {
      b.forEach((val) => {
        val.flag = '';
        val.line = idx + 1;
      });
      if (idx % 2 > 0) {
        if (idx != newData.length - 1) {
          b[b.length - 1].flag = 'evenNumber';
        }
        return a.concat(b.reverse());
      }
      if (idx != newData.length - 1) {
        b[b.length - 1].flag = 'oddNumber';
      }
      return a.concat(b);
    }, []);
    // 数组重整
    setNodeList(newList);
  };
  useEffect(() => {
    if (dataList?.length) setVisibleNumber();
    window.addEventListener('resize', debounce(setVisibleNumber, 300));
    return () => {
      window.removeEventListener('resize', setVisibleNumber);
    };
  }, [dataList]);

  return (
    <>
      <Collapse defaultActiveKey={['1']}>
        <Panel header="查看运输动态数据信息（点击可收起/展开），此处的数据均为系统自动获取" key="1">
          {nodeList.length ? (
            <Space
              size={0}
              wrap={true}
              className={styles.content}
              style={{
                justifyContent: chunkNum % 2 == 0 ? 'flex-end' : 'flex-start',
                transform: `translateX(-${
                  chunkNum % 2 == 0
                    ? document.body.getBoundingClientRect().width - 260 - itemNum * 120
                    : 0
                }px)`,
              }}
            >
              {nodeList.map((val: any, idx) => {
                return (
                  <div className={styles.wrap} key={idx}>
                    <div className={styles.node}>
                      {idx < nodeList.length - 1 ? (
                        <div
                          className={
                            val.flag == 'oddNumber'
                              ? styles.oddTransTime
                              : val.line % 2 > 0
                              ? styles.transTime
                              : ''
                          }
                        >
                          {val.timeCost > 60
                            ? `${Math.floor(val.timeCost / 60)}小时${Math.floor(
                                val.timeCost % 60,
                              )}分钟`
                            : `${val.timeCost}分钟`}
                        </div>
                      ) : null}
                      <div
                        style={{
                          backgroundColor:
                            new Date(val.date).getTime() > Date.now()
                              ? 'rgb(24, 144, 255)'
                              : 'green',
                        }}
                        className={styles.nodeAction}
                      />
                      <div className={styles.actionDesc}>
                        <div>{val.nodeName}</div>
                        {val.date ? (
                          <div>{moment(val.date).format('YYYY-MM-DD HH:mm:ss')}</div>
                        ) : null}
                        {val.nodeCode == 'dispatch' ? <div>{val.carNo || ''}</div> : null}
                        {val.nodeCode == 'inFactory' ? <div>{val.loadingFarm}</div> : null}
                        {['weighing', 'unload'].includes(val.nodeCode) ? (
                          <Tooltip title={val.goods}>
                            <div
                              style={{
                                cursor: 'pointer',
                                color: 'rgb(44, 101, 247)',
                                textDecoration: 'underline',
                              }}
                            >
                              {val.goods.split('；')?.[0]}
                            </div>
                          </Tooltip>
                        ) : null}
                        {val.nodeCode == 'unload' ? <div>{val.unloadingFarm}</div> : null}
                        {val.nodeCode == 'outFactory' ? <div>{val.unloadingFarm}</div> : null}
                      </div>
                    </div>
                    {val.flag ? (
                      <div
                        className={`${styles.circle} ${
                          val.flag == 'oddNumber' ? styles.rightCircle : styles.leftCircle
                        }`}
                      />
                    ) : null}
                    {/* {idx % 2 == 0 && (idx + 1) % itemNum == 0 ? (
                    <div className={`${styles.circle} ${styles.rightCircle}`} />
                  ) : null}
                  {idx % 2 == 1 && (idx + 1) % itemNum == 1 ? (
                    <div className={`${styles.circle} ${styles.leftCircle}`} />
                  ) : null} */}
                  </div>
                );
              })}
            </Space>
          ) : (
            <Empty />
          )}
        </Panel>
      </Collapse>
    </>
  );
};

export default TimeLine;
