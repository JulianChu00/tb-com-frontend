/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-26 13:24:47
 * @LastEditTime: 2024-10-22 09:41:36
 */
import React, { useState, useEffect } from 'react';
import { Result, Modal, Form, Input, message } from 'antd';
import { useModel, history } from 'umi';
import { UserOutlined } from '@ant-design/icons';
import { IMAGE_PATH, PWD_REGEX } from '@/utils/common';
import styles from './index.less';
import { modifyPwd, logout, getEncryptKey, secretModifyPwd } from '@/services/User';
import { removeLocal } from '@/utils/session';
import { getAllDicts } from '@/services/System';
import { encryption, getRolesAuthority } from '@/utils/utils';
import Footer from '@/components/Footer';
import SettleIndex from './SettleIndex';
import TransportSum from './TransportSum';

export default function PageIndex() {
  const [form] = Form.useForm();
  const isDefPwd = localStorage.isDefPwd;
  const { initialState } = useModel('@@initialState');
  const currentUserRole = initialState?.currentUser?.roles || [];

  const currentUser = initialState?.currentUser?.user;
  const currentRoles = currentUser?.roles || [];
  const adminRole = ['admin', 'zbgl'];
  const isAdmin = getRolesAuthority(currentUserRole, adminRole);

  const isSP = currentRoles.filter(
    (it: any) => it.roleKey.includes('SP') || it.roleKey.includes('SFWDGLY'),
  ).length;
  const [open, setOpen] = useState(isDefPwd === 'true');
  const submitModal = async () => {
    try {
      const { password } = await form.validateFields();
      const { data } = await getEncryptKey({});
      const params = {
        username: currentUser.userName,
        password: encryption(data, password),
      };
      secretModifyPwd(params)
        .then((res: any) => {
          if (res.code == 200) {
            message.success('修改密码成功，请重新登录！');
            setOpen(false);
            logout().then((res: any) => {
              if (res.code === 200) {
                history.push('/login');
                removeLocal();
              }
            });
          } else {
            message.error(res.msg);
          }
        })
        .catch(() => {
          message.error('修改密码失败，请稍后重试');
        });
    } catch {}
  };
  const hideModal = () => {
    setOpen(false);
  };
  const onFinish = (values: any) => {
    console.log('Success:', values);
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };

  useEffect(() => {
    getAllDicts().then((res: any) => {
      if (res.code == 200) {
        const { data = {} } = res;
        localStorage.setItem('allDicts', JSON.stringify(data));
        if (isSP) {
          message.success(`${currentUser?.userName} ${currentUser?.nickName} 欢迎使用物流系统`);
        }
      }
    });
  }, []);
  return (
    <div className={styles.indexNormal}>
      {isDefPwd === 'true' ? (
        <Modal
          title="当前账号使用默认密码，请修改！"
          visible={open}
          // footer={null}
          onOk={submitModal}
          // onCancel={hideModal}
          okText="确认"
          // cancelText="取消"
          closable={false}
          maskClosable={false}
          cancelButtonProps={{ style: { display: 'none' } }}
        >
          <Form
            form={form}
            name="basic"
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 18 }}
            initialValues={{ remember: false }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            autoComplete="off"
          >
            <Form.Item
              label="新密码"
              name="password"
              help="新密码长度要求8~16位且同时包含大小写字母，数字，特殊字符"
              rules={[
                { required: true, message: '请输入新密码（8~16位）' },
                () => ({
                  validator(_, value) {
                    if (!PWD_REGEX.test(value)) {
                      return Promise.reject(
                        new Error('新密码长度要求8~16位且同时包含大小写字母，数字，特殊字符！'),
                      );
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
              hasFeedback
            >
              <Input.Password allowClear placeholder="请输入新密码（8~16位）" />
            </Form.Item>

            <Form.Item
              label="再次输入"
              name="confirm"
              dependencies={['password']}
              hasFeedback
              rules={[
                {
                  required: true,
                  message: '请再次输入密码',
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的密码不一致！'));
                  },
                }),
              ]}
            >
              <Input.Password allowClear placeholder="请再次输入密码" />
            </Form.Item>
          </Form>
        </Modal>
      ) : (
        ''
      )}
      {isSP ? (
        <SettleIndex />
      ) : (
        <div className={styles.resultWarp}>
          <Result
            icon={<UserOutlined style={{ fontSize: 70 }} />}
            title={
              <div style={{ fontSize: 20 }}>
                <div>{currentUser?.userName}</div>
                <div>{currentUser?.nickName}</div>
              </div>
            }
            subTitle={<div style={{ fontSize: 32, color: '#000' }}>欢迎进入物流系统！</div>}
          />
          {isAdmin ? <TransportSum /> : ''}
        </div>
      )}

      <Footer />
    </div>
  );
}
