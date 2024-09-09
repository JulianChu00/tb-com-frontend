import { updateMsgStatus } from '@/services/System';
import { mapList } from '@/utils/common';
import { openNewRoute } from '@/utils/utils';
import { RightOutlined } from '@ant-design/icons';
import { Modal, Button, Divider, Empty, List, notification, Skeleton, Space } from 'antd';
import { merge } from 'lodash';
import React, { useEffect, useState } from 'react';
import { history } from 'umi';
const { warning } = Modal;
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
const App: React.FC = (props: any) => {
  const { currentUser, data, getMsgTotal, setShowOverlay } = props;
  let role = '';
  const currentUserRole = currentUser.roles || [];

  const roleList = ['wlnq', 'zhbwlzy', 'dqcw', 'cwbkj'];
  for (let i = 0; i < roleList.length; i++) {
    const ele = roleList[i];
    if (currentUserRole.some((val: any) => val.roleKey == ele)) {
      role = ele;
      break;
    }
  }
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState([]);

  const toOrderDetail = (item: any) => {
    // sys_settle_rule_item消息 出现弹窗
    if (item.showModal) {
      const dataMsg = JSON.parse(item.noticeData).dataMsg;
      const msgList = dataMsg.split('\n');

      warning({
        title: '规则修改详情',
        width: 800,
        content: (
          <>
            {msgList.map((msg, index) => {
              return (
                <div>
                  {index + 1}、{msg}
                </div>
              );
            })}
          </>
        ),
        zIndex: 1040,
        onOk() {
          console.log('OK');
        },
        onCancel() {
          console.log('Cancel');
        },
      });
      return;
    }
    const { noticeCode, noticeInfoId, noticeData } = item;

    updateMsgStatus(noticeInfoId).then((res: any) => {
      if (res.code == 200) getMsgTotal();
    });
    notification.close('message');
    setShowOverlay(false);
    if (['sys_settle_fee', 'sys_settle_rule', 'sys_settle_item'].includes(noticeCode)) {
      openNewRoute(`/#${item.pathname}?auditNo=${item.bizId}`);
      // history.push({
      //   pathname: item.pathname,
      //   query: {
      //     auditNo: item.bizId,
      //   },
      // });
      return;
    }

    history.push(
      merge(mapList[noticeCode], {
        pathname: mapList[noticeCode].path?.[role] || mapList[noticeCode].pathname,
        query: ['sys_porder_change', 'sys_porder_cancel', 'sys_porder_urgent'].includes(noticeCode)
          ? { dispatcher: currentUser?.userName, orderNo: JSON.parse(noticeData || '{}')?.orderNo }
          : { dispatcher: currentUser?.userName },
      }),
    );
  };

  useEffect(() => {
    if (data?.length) {
      const dataList = data.map((val: any) => {
        return {
          ...val,
          ...mapList[val.noticeCode],
        };
      });
      setList(dataList);
    } else {
      setList(data);
    }
  }, [data]);
  console.log(list, 'list');
  return (
    <>
      {list?.length ? (
        <List
          pagination={{ position: 'bottom', align: 'end' }}
          dataSource={list}
          style={{ maxHeight: 450, overflow: 'auto' }}
          renderItem={(item) => (
            <List.Item
              key={item.noticeInfoId}
              actions={[
                <Space key={item.noticeInfoId}>
                  <span>{item.createTime}</span>
                  <Button type="link" onClick={() => toOrderDetail(item)}>
                    {item.handleText}
                    <RightOutlined />
                  </Button>
                </Space>,
              ]}
            >
              <List.Item.Meta title={item.showModal ? item.remark : item.message} />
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
