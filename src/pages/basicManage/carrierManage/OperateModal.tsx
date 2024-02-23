/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-02-22 10:38:57
 * @LastEditTime: 2024-02-23 13:17:26
 */
import { Button, Input, Modal, Popconfirm, Space, message } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { ActionType, ProFormInstance, ProTable } from '@ant-design/pro-components';
import moment from 'moment';
import styles from './carrierStyle.less';
import {
  getUserListByCarrier,
  addUserCarrierRel,
  delUser,
  updateUserCarrierRel,
} from '@/services/Basic';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { resetPwd } from '@/services/System';
const { confirm } = Modal;
export default function OperateModal(props: any) {
  const ref = useRef<ActionType>();
  const { operaterVisible, setOperaterVisible, editItem } = props;
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const handleCancel = () => {
    setOperaterVisible(false);
  };
  const queryData = (params: any) => {
    getUserListByCarrier({ carrierId: editItem.id, ...params }).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '查询失败');
        return;
      }
      setTableData(res.data);
    });
  };
  const handleSubmit = (pageProps: any) => {
    queryData(pageProps);
  };
  const handleReset = () => {
    handleSubmit({});
    ref?.current?.reset();
  };
  useEffect(() => {
    handleReset();
  }, []);
  const columns = [
    {
      title: '姓名',
      dataIndex: 'nickName',
      key: 'nickName',
      width: 200,
      render: (_, record: any) => {
        if (record.edit) {
          return (
            <Input
              value={record.nickName}
              onChange={(e) => {
                handleChange(e.target.value, 'nickName', record.id);
              }}
            />
          );
        }
        return <span>{record.nickName}</span>;
      },
    },
    {
      title: '身份证号码',
      dataIndex: 'idCard',
      key: 'idCard',
      width: 200,
      render: (_, record: any) => {
        if (record.edit) {
          return (
            <Input
              value={record.idCard}
              onChange={(e) => {
                handleChange(e.target.value, 'idCard', record.id);
              }}
            />
          );
        }
        return <span>{record.idCard}</span>;
      },
    },
    {
      title: '联系电话',
      dataIndex: 'phonenumber',
      key: 'phonenumber',
      width: 200,
      render: (_, record: any) => {
        if (record.edit) {
          return (
            <Input
              value={record.phonenumber}
              onChange={(e) => {
                handleChange(e.target.value, 'phonenumber', record.id);
              }}
            />
          );
        }
        return <span>{record.phonenumber}</span>;
      },
    },
    {
      title: '操作',
      dataIndex: 'depName',
      ellipsis: true,
      search: false,
      width: 200,
      align: 'center',
      render: (_, record: any) => {
        if (record.edit) {
          return (
            <Space>
              <Button
                type="link"
                onClick={() => {
                  handleSave(record);
                }}
                disabled={btnLoading}
                loading={btnLoading}
              >
                保存
              </Button>
              <Popconfirm
                placement="topLeft"
                title="确认删除吗？"
                onConfirm={() => {
                  handleDelete(record);
                }}
                okText="确定"
                cancelText="取消"
              >
                <Button danger type="text">
                  删除
                </Button>
              </Popconfirm>

              <Button type="link" onClick={() => handleResetPassword(record)}>
                重置密码
              </Button>
            </Space>
          );
        }
        return (
          <Space>
            <Button
              type="link"
              onClick={() => {
                handleChange(true, 'edit', record.id);
              }}
            >
              修改
            </Button>
            <Popconfirm
              placement="topLeft"
              title="确认删除吗？"
              onConfirm={() => {
                handleDelete(record);
              }}
              okText="确定"
              cancelText="取消"
            >
              <Button danger type="text">
                删除
              </Button>
            </Popconfirm>
            <Button type="link" onClick={() => handleResetPassword(record)}>
              重置密码
            </Button>
          </Space>
        );
      },
    },
  ];
  // 重置密码
  const handleResetPassword = (record: any) => {
    confirm({
      title: '确认重置吗?',
      icon: <ExclamationCircleOutlined />,
      okText: '是',
      okType: 'danger',
      cancelText: '否',
      onOk() {
        resetPwd(record)
          .then((res: any) => {
            if (res.code == 200) {
              message.success('重置成功！');
            } else {
              message.error(res.msg || '重置失败！');
            }
          })
          .catch(() => {
            message.error('重置失败！');
          });
      },
    });
  };
  const handleDelete = (record: any) => {
    if (record.carrierId) {
      delUser({ id: record.id, userId: record.userId }).then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg || '删除失败');
          return;
        }
        message.success('删除成功');
        handleReset();
      });
    } else {
      const new_data = tableData.filter((it) => it.id !== record.id);
      setTableData(new_data);
    }
  };
  const handleChange = (val: string | boolean, name: string, id: string | number) => {
    const newData = tableData.map((it: any) => {
      if (it.id === id) {
        return {
          ...it,
          [name]: val,
        };
      }
      return {
        ...it,
      };
    });
    setTableData(newData);
  };
  const handleSave = (row: any) => {
    const cardReg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
    const phoneReg = /^1[3-9]{1}[0-9]{9}$/;
    const { idCard, phonenumber, nickName, carrierId, ...rest } = row;
    if (!nickName) {
      message.error('姓名不能为空');
      return;
    }
    if (!cardReg.test(idCard)) {
      message.error('身份证号格式不对');
      return;
    }
    if (!phoneReg.test(phonenumber)) {
      message.error('手机号格式不对');
      return;
    }
    setBtnLoading(true);
    let fn = carrierId ? updateUserCarrierRel : addUserCarrierRel;
    let params = {
      carrierId: editItem.id,
      idCard,
      nickName,
      phonenumber,
    };
    if (carrierId) {
      params = {
        ...params,
        ...rest,
      };
    }
    fn({
      ...params,
    }).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '保存失败');
        setBtnLoading(false);
        return;
      }
      handleChange(false, 'edit', row.id);
      message.success('保存成功');
      handleReset();
      setBtnLoading(false);
    });
  };
  const handleAdd = () => {
    const item = {
      id: moment().valueOf(),
      nickName: '',
      idCard: '',
      phonenumber: '',
      edit: true,
    };
    const new_data = [...tableData, item];
    setTableData(new_data);
  };
  return (
    <Modal width={1000} visible={operaterVisible} onCancel={handleCancel} footer={null}>
      <ProTable
        actionRef={ref}
        className={styles.OperateModal}
        size="small"
        columns={columns}
        loading={loading}
        dataSource={tableData}
        rowKey="id"
        options={false}
        toolBarRender={() => [
          <Button key="button" type="primary" onClick={handleAdd}>
            加一行
          </Button>,
        ]}
        search={{
          defaultCollapsed: false,
          span: 6,
        }}
        onSubmit={handleSubmit}
        onReset={handleReset}
        pagination={false}
      />
    </Modal>
  );
}
