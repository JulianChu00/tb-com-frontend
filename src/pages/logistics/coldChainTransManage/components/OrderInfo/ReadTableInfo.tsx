//订单信息-下半部分
import React, { useEffect, useState } from 'react';
import { Table, Image, message } from 'antd';
import styles from './orderInfo.less';
import { unloadingStatusList } from '@/utils/common';
import { getToken } from '@/utils/session';
import axios from 'axios';
import { Loading } from '@/components/Loading';

interface Item {
  name: string;
  goodsTime: string;
  address: string;
  ywy: string;
  ywylxfs: string;
  ywyxdsj: string;
  index: number;
  khlxfs: string;
  goods: [];
}

export default function Index(props: any) {
  const { salesOrderList } = props;
  const [expandedRowKeys, setExpandedRowKeys] = useState([]); //展开行
  const [imgUrl, setImgUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  // get请求预览图片
  const preViewImg = async (id: any) => {
    setLoading(true);
    axios({
      method: 'get',
      url: '/logistics/fileUploadBase/download',
      responseType: 'blob',
      timeout: 600 * 1000,
      params: { id },
      headers: {
        Authorization: getToken(),
      },
    })
      .then((response) => {
        setLoading(false);
        if (response.data) {
          const blob = new Blob([response.data]);
          const url = window.URL.createObjectURL(blob);
          setImgUrl(url);
          setVisible(true);
        } else {
          message.error('预览失败');
        }
      })
      .catch(() => {
        setLoading(false);
        message.error('接口超时');
      });
  };

  useEffect(() => {
    const new_orderDetailList = salesOrderList.map((it: any, index: number) => {
      return {
        ...it,
        index,
      };
    });
    const expandedRowKeys = new_orderDetailList.map((it: Item) => it.id);
    setExpandedRowKeys(expandedRowKeys);
  }, [salesOrderList]);

  const parentColumns: any = [
    {
      title: '销售订单号',
      dataIndex: 'salesOrderNo',
      key: 'salesOrderNo',
      align: 'center',
      width: '16%',
      className: 'deepGray',
    },
    {
      title: '客户姓名',
      dataIndex: 'customerName',
      key: 'customerName',
      align: 'center',
      width: '8%',
      className: 'deepGray',
    },
    {
      title: '客户要求到货时间',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      align: 'center',
      width: '12%',
      className: 'deepGray',
    },
    {
      title: '卸货地点',
      dataIndex: 'customerAddr',
      key: 'customerAddr',
      align: 'center',
      width: '14%',
      className: 'deepGray',
    },
    {
      title: '卸货状态',
      dataIndex: 'unloadingStatus',
      key: 'unloadingStatus',
      align: 'center',
      width: '10%',
      className: 'deepGray',
      render: (text: any) => {
        return (
          <span style={{ color: text == '4' ? 'rgb(240, 7, 7)' : 'rgb(16, 16, 16)' }}>
            {unloadingStatusList[text]}
          </span>
        );
      },
    },
    {
      title: '实际到货时间',
      dataIndex: 'unloadingTime',
      key: 'unloadingTime',
      align: 'center',
      width: '12%',
      className: 'deepGray',
    },
    {
      title: '里程(KM)',
      dataIndex: 'mileage',
      key: 'mileage',
      align: 'center',
      width: '6%',
      className: 'deepGray',
    },
    {
      title: '客户确认信息',
      dataIndex: 'attachment',
      key: 'attachment',
      align: 'center',
      width: '12%',
      className: 'deepGray',
      render: (text: string) => {
        return text ? (
          <>
            {text.split(';').map((val: any, idx: string | number) => {
              return (
                <>
                  <span
                    key={idx + 'text'}
                    style={{
                      color: 'rgb(44, 101, 247)',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      marginRight: 10,
                    }}
                    onClick={() => {
                      preViewImg(val);
                    }}
                  >
                    附件{idx + 1};
                  </span>
                  <Image
                    key={idx + 'img'}
                    style={{ display: 'none' }}
                    preview={{
                      visible,
                      src: imgUrl,
                      onVisibleChange: (value) => {
                        setVisible(value);
                      },
                    }}
                  />
                </>
              );
            })}
          </>
        ) : (
          <></>
        );
      },
    },

    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
      width: '10%',
      className: 'deepGray',
    },
  ];

  const expandedRowRender = (parent: any) => {
    const goods = parent.transportGoodsColdList;
    const childColumns: any = [
      {
        key: 'goodsType',
        align: 'center',
        width: '16%',
      },
      {
        title: '货物类型',
        dataIndex: 'goodsType',
        key: 'goodsType',
        align: 'center',
        width: '8%',
      },
      {
        title: '产品级别',
        dataIndex: 'productLevel',
        key: 'productLevel',
        align: 'center',
        width: '12%',
      },
      {
        title: '数量',
        dataIndex: 'goodsNumber',
        key: 'goodsNumber',
        align: 'center',
        width: '14%',
      },
      {
        title: '重量(KG)',
        dataIndex: 'goodsAvgWeight',
        key: 'goodsAvgWeight',
        align: 'center',
        width: '10%',
      },
      {
        key: 'goodsAvgWeight',
        align: 'center',
        width: '12%',
      },
      {
        key: 'goodsAvgWeight',
        align: 'center',
        width: '6%',
      },
      {
        key: 'goodsAvgWeight',
        align: 'center',
        width: '12%',
      },
      {
        key: 'goodsAvgWeight',
        align: 'center',
        width: '10%',
      },
    ];

    return (
      <Table
        className={styles.subTable}
        columns={childColumns}
        bordered
        size="small"
        tableLayout="fixed"
        dataSource={goods}
        pagination={false}
      />
    );
  };
  return (
    <>
      <Loading show={loading} tip="加载中" />
      {salesOrderList.map((item: any) => {
        return (
          <Table
            className={styles.tableWarp}
            columns={parentColumns}
            bordered
            size="small"
            tableLayout="fixed"
            rowKey="id"
            key={item.id}
            dataSource={[item]}
            expandable={{
              expandedRowRender,
              expandedRowKeys,
              onExpand: (expanded: boolean, record: any) => {
                if (expanded) {
                  const new_expandedRowKeys = [...expandedRowKeys, record.id];
                  setExpandedRowKeys(new_expandedRowKeys);
                } else {
                  const new_expandedRowKeys = expandedRowKeys.filter(
                    (val: any) => val !== record.id,
                  );
                  setExpandedRowKeys(new_expandedRowKeys);
                }
              },
              rowExpandable: (record: any) =>
                record.transportGoodsColdList && record.transportGoodsColdList.length,
            }}
            pagination={false}
          />
        );
      })}
    </>
  );
}
