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
      width: 160,
    },
    {
      title: '客户姓名',
      dataIndex: 'customerName',
      key: 'customerName',
      align: 'center',
      width: 90,
    },
    {
      title: '客户要求到货时间',
      dataIndex: 'deliveryTime',
      key: 'deliveryTime',
      align: 'center',
    },
    {
      title: '卸货地点',
      dataIndex: 'customerAddr',
      key: 'customerAddr',
      align: 'center',
      width: 200,
    },
    {
      title: '卸货状态',
      dataIndex: 'unloadingStatus',
      key: 'unloadingStatus',
      align: 'center',
      width: 100,
      render: (text: any) => {
        return (
          <span style={{ color: text == '4' ? 'rgb(240, 7, 7)' : 'rgb(16, 16, 16)' }}>
            {unloadingStatusList[text]}
          </span>
        );
      },
    },
    {
      title: '卸货时间',
      dataIndex: 'unloadingTime',
      key: 'unloadingTime',
      align: 'center',
    },
    {
      title: '里程(KM)',
      dataIndex: 'mileage',
      key: 'mileage',
      align: 'center',
      width: 100,
    },
    {
      title: '客户确认信息',
      dataIndex: 'attachmentValue',
      key: 'attachmentValue',
      align: 'center',
      render: (text: string, record: { attachmentRequired: number }) => {
        return text && record.attachmentRequired == 1 ? (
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
                    // width={200}
                    key={idx + 'img'}
                    style={{ display: 'none' }}
                    // src={imgUrl}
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
            {/* <Image.PreviewGroup>
              {text.split(';').map((val, idx) => {
                return <Image width={50} key={idx} src={preViewImg(val)} />;
              })}
            </Image.PreviewGroup> */}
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
      width: 150,
      // render: (text: any) => {
      //   return <span style={{ fontSize: '15px' }}>{text} </span>;
      // },
    },
  ];

  const expandedRowRender = (parent: any) => {
    const goods = parent.transportGoodsColdList;
    const childColumns: any = [
      {
        title: '货物类型',
        dataIndex: 'goodsType',
        key: 'goodsType',
        align: 'center',
        width: 160,
      },
      {
        title: '产品级别',
        dataIndex: 'productLevel',
        key: 'productLevel',
        align: 'center',
        width: 160,
      },
      {
        title: '数量',
        dataIndex: 'goodsNumber',
        key: 'goodsNumber',
        align: 'center',
        width: 90,
      },
      {
        title: '重量(KG)',
        dataIndex: 'goodsAvgWeight',
        key: 'goodsAvgWeight',
        align: 'center',
        width: 90,
      },
    ];

    return (
      <Table
        style={{ width: '90%', margin: '8px 0 0 10%' }}
        columns={childColumns}
        bordered
        dataSource={goods}
        pagination={false}
      />
    );
  };
  return (
    <>
      <Loading show={loading} tip="加载中" />
      <Table
        className={styles.tableWarp}
        columns={parentColumns}
        bordered
        rowKey="id"
        dataSource={salesOrderList}
        expandable={{
          expandedRowRender,
          expandedRowKeys,
          onExpand: (expanded: boolean, record: any) => {
            if (expanded) {
              const new_expandedRowKeys = [...expandedRowKeys, record.id];
              setExpandedRowKeys(new_expandedRowKeys);
            } else {
              const new_expandedRowKeys = expandedRowKeys.filter((val) => val !== record.id);
              setExpandedRowKeys(new_expandedRowKeys);
            }
          },
          rowExpandable: (record: any) =>
            record.transportGoodsColdList && record.transportGoodsColdList.length,
        }}
        pagination={false}
      />
    </>
  );
}
