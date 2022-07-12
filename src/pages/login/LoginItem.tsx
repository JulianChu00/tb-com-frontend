/*
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-14 14:24:58
 * @LastEditTime: 2022-07-07 13:33:20
 */
import React, { useState } from 'react'
import { Form, Input, Button, message } from 'antd';
import styles from './loginStyle.less'
import { login } from '@/services/User'
import { history, useModel } from 'umi';
import { queryCurrentUserMenus } from '@/services/Common';

const Login = (props: any) => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState(false);
  const onFinish = (values: any) => {
    // setLoading(true);
    // login(values).then((res: any) => {
    //   if(res.Success){
    //     setLoading(false);
    //     history.push('/systemManage');
    //     message.success('登录成功');
    //     fetchUserInfo();
    //   }else{
    //     setLoading(false)
    //   }

    // })
    history.push('/systemManage');

  };

  const onFinishFailed = (errorInfo: any) => {
    console.log('Failed:', errorInfo);
  };

  const fetchUserInfo = async () => {
    const userInfo = await initialState?.fetchUserInfo?.();
    // 有用户信息 设置菜单
    // if (userInfo) {
    //   const menus = await queryCurrentUserMenus();
    //   setInitialState({
    //     ...initialState,
    //     currentUser: userInfo,
    //     menuData : menus,
    //   });
    // }
  };
  // 校验手机号
  const checkPhoneNumber = (rule, value, callback) => {
    let regExp = /^1(3|4|5|6|7|8|9)\d{9}$/
    if (regExp.test(value)) {
      callback()
    } else {
      callback("请输入正确手机号！")
    }
  }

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
        //   'account': '02004985',
        //   'password': 'tb19970118'
        // }}
      >
        <Form.Item
          label="账号"
          name="account"
          rules={[
            {
              required: true,
              message: '请输入你的账号',
            },
          ]}
        >
          <Input placeholder='请输入工号或手机号登录' />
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
          <Input.Password />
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
          <Button loading={loading} type="primary" htmlType="submit" className={styles.loginFormButton}>
            登录
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};
export default Login
