import { RightOutlined } from '@ant-design/icons';
import { Avatar, Button, Divider, Empty, List, notification, Skeleton, Space } from 'antd';
import React, { useEffect, useState } from 'react';
import { history } from 'umi';

interface DataType {
  gender: string;
  name: {
    title: string;
    first: string;
    last: string;
  };
  email: string;
  picture: {
    large: string;
    medium: string;
    thumbnail: string;
  };
  nat: string;
}
const dataSource = [
  {
    message: '您有新的订单未调度，请及时进行调度处理！',
    type: '1',
    time: '2023-06-15',
    handleText: '去处理',
  },
  {
    message: '您有已派遣的运输单需要司机接单，当前司机已超过2小时未接单，请及时联系司机接单!',
    type: '2',
    time: '2023-06-15',
    handleText: '去处理',
  },
  {
    message: '您有已派遣的运输单需要司机发车，当前司机已超过2小时未发车，请及时联系司机发车!',
    type: '3',
    time: '2023-06-15',
    handleText: '去处理',
  },
  {
    message: '您有运输单司机已完成信息上传，请及时进入运输单确认信息!',
    type: '4',
    time: '2023-06-15',
    handleText: '去确认',
  },
  {
    message: '您有运输单已生成结算单，请及时进入结算单进行初审核对!',
    type: '5',
    time: '2023-06-15',
    handleText: '去初审',
  },
  {
    message: '您有结算单已完成初审核对，请及时进入结算单进行复核!',
    type: '6',
    time: '2023-06-15',
    handleText: '去复核',
  },
];
const App: React.FC = (props: any) => {
  const { currentUser } = props;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(dataSource);
  const mapList = {
    '1': {
      pathname: '/logistics/order/list',
      query: { dispatcher: currentUser?.userName, from: 'message' },
    },
    '2': {
      pathname: '/logistics/transportOrder/list',
      query: { dispatcher: currentUser?.userName, status: 1, from: 'message' },
    },
    '3': {
      pathname: '/logistics/transportOrder/list',
      query: { dispatcher: currentUser?.userName, status: 2, from: 'message' },
    },
    '4': {
      pathname: '/logistics/transportOrder/list',
      query: {
        dispatcher: currentUser?.userName,
        status: 4,
        operationStatus: 1,
        from: 'message',
      },
    },
    '5': {
      pathname: '/expense/customer',
      query: { stateCodeList: '1', activeKey: '0', from: 'message' },
    },
    '6': {
      pathname: '/expense/customer',
      query: { stateCodeList: '3', activeKey: '1', from: 'message' },
    },
  };

  const toOrderDetail = ({ type }: any) => {
    notification.close('message');
    history.replace(mapList[type]);
  };

  useEffect(() => {}, []);

  return (
    <>
      {data?.length ? (
        <List
          dataSource={data}
          renderItem={(item) => (
            <List.Item
              key={item.type}
              actions={[
                <Space key={item.type}>
                  <span>{item.time}</span>
                  <Button type="link" onClick={() => toOrderDetail(item)}>
                    {item.handleText}
                    <RightOutlined />
                  </Button>
                </Space>,
              ]}
            >
              <List.Item.Meta title={item.message} />
            </List.Item>
          )}
        />
      ) : (
        <Empty description="暂无消息" />
      )}
    </>
  );
};

export default App;
