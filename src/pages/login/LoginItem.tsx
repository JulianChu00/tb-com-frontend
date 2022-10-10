/*
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-14 14:24:58
 * @LastEditTime: 2022-09-08 13:23:13
 */
import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import styles from './loginStyle.less';
import { login, getUserInfo } from '@/services/User';
import { history, useModel } from 'umi';
import { queryCurrentUserMenus } from '@/services/Common';
import { setToken } from '@/utils/session';

const Login = (props: any) => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState(false);
  const onFinish = (values: any) => {
    setLoading(true);
    login(values).then((res: any) => {
      if (res.code === 200) {
        setLoading(false);
        history.push('/index');
        setToken(res.token);
        message.success('登录成功');
        sessionStorage.setItem('isDefPwd',res.isDefPwd)
        fetchUserInfo();
      } else {
        message.error(res.msg || '登录失败');
        setLoading(false);
      }
    });
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };

  const fetchUserInfo = async () => {
    const currentUser = await initialState?.fetchUserInfo?.();

    // const currentUser = userInfo?.currentUser;
    // 有用户信息 设置菜单
    if (currentUser) {
      const menus = await queryCurrentUserMenus();
      setInitialState({
        ...initialState,
        currentUser: currentUser,
        menuData: menus,
      });
    }
  };

  return (
    <div className={styles.loginContent}>
      <Form
        name="basic"
        labelCol={{
          span: 6,
        }}
        wrapperCol={{
          span: 16,
        }}
        className={styles.loginForm}
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        autoComplete="off"
        // initialValues={{
        //   'username': 'admin',
        //   'password': 'admin123'
        // }}
      >
        <Form.Item
          label="账号"
          name="username"
          rules={[
            {
              required: true,
              message: '请输入你的账号',
            },
          ]}
        >
          <Input placeholder="请输入工号登录" />
        </Form.Item>
        {/* <Form.Item
        label="手机号"
        name="phone"
        rules={[
          {
            required: true,
            validator: checkPhoneNumber

          },
        ]}
      >
        <Input />
      </Form.Item> */}
        <Form.Item
          label="密码"
          name="password"
          rules={[
            {
              required: true,
              message: '请输入你的密码',
            },
          ]}
          className={styles.loginLastRow}
        >
          <Input.Password placeholder="默认密码为手机号" />
        </Form.Item>
        {/* <Form.Item
          wrapperCol={{
            offset: 6,
            span: 16,
          }}
          className={styles.loginText}
        >
          <span onClick={() => { props.setLoginType('register') }}>没有账号？去注册</span>
        </Form.Item> */}

        <Form.Item
          wrapperCol={{
            offset: 6,
            span: 16,
          }}
        >
          <Button
            loading={loading}
            type="primary"
            htmlType="submit"
            className={styles.loginFormButton}
          >
            登录
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};
export default Login;
