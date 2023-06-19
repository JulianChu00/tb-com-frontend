/*
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-14 14:24:58
 * @LastEditTime: 2022-09-08 13:23:13
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Form, Input, Button, message, notification } from 'antd';
import styles from './loginStyle.less';
import { login, getUserInfo } from '@/services/User';
import { history, useModel } from 'umi';
import { queryCurrentUserMenus } from '@/services/Common';
import { setToken } from '@/utils/session';
import MessagesList from '@/components/RightContent/MessagesList';
import { MessageOutlined } from '@ant-design/icons';

const Login = (props: any) => {
  const { initialState, setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState(false);
  const [beginClientX, setBeginClientX] = useState(0);
  const [maxwidth, setMaxwidth] = useState('');
  const [mouseMoveStata, setMouseMoveStata] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState(false);
  const [confirmWords, setConfirmWords] = useState('拖动滑块验证');
  const dragRef = useRef();
  const moveRef = useRef();
  const dragTextRef = useRef();
  const dragBgRef = useRef();
  const openNotification = (user) => {
    notification.open({
      message: '通知',
      key: 'message',
      description: <MessagesList currentUser={user} />,
      className: 'custom-class',
      duration: null,
      icon: <MessageOutlined />,
      top: 50,
      style: {
        width: 800,
      },
    });
  };
  const onFinish = (values: any) => {
    if (!confirmSuccess) return;
    setLoading(true);
    login(values).then((res: any) => {
      if (res.code === 200) {
        setLoading(false);
        history.push('/index');
        setToken(res.token);
        message.success('登录成功');
        sessionStorage.setItem('isDefPwd', res.isDefPwd);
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
    openNotification(currentUser);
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
  // mousedown事件
  const mousedownFn = (e) => {
    if (!confirmSuccess) {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      e.preventDefault && e.preventDefault(); //阻止文字选中等 浏览器默认事件
      setMouseMoveStata(true);
      setBeginClientX(e.clientX);
    }
  };
  //验证成功函数
  const successFunction = () => {
    setConfirmSuccess(true);
    setConfirmWords('验证通过');
    document.getElementsByTagName('html')[0].removeEventListener('mousemove', mouseMoveFn);
    document.getElementsByTagName('html')[0].removeEventListener('mouseup', mouseUpFn);
    dragTextRef.current.style.color = '#fff';
    moveRef.current.style.left = maxwidth + 'px';
    dragBgRef.current.style.width = maxwidth + 'px';
  };

  // mousemove事件
  const mouseMoveFn = (e) => {
    if (mouseMoveStata) {
      let width = e.clientX - beginClientX;
      if (width > 0 && width <= maxwidth) {
        moveRef.current.style.left = width + 'px';
        dragBgRef.current.style.width = width + 'px';
      } else if (width > maxwidth) successFunction();
    }
  };
  //mouseup事件
  const mouseUpFn = (e) => {
    setMouseMoveStata(false);
    const width = e.clientX - beginClientX;
    if (width < maxwidth) {
      moveRef.current.style.left = 0 + 'px';
      dragBgRef.current.style.width = 0 + 'px';
    }
    document.getElementsByTagName('html')[0].removeEventListener('mousemove', mouseMoveFn);
    document.getElementsByTagName('html')[0].removeEventListener('mouseup', mouseUpFn);
  };

  useEffect(() => {
    document.getElementsByTagName('html')[0].removeEventListener('mousemove', mouseMoveFn);
    document.getElementsByTagName('html')[0].removeEventListener('mouseup', mouseUpFn);
    if (mouseMoveStata) {
      // 监听手指的触摸事件
      document.getElementsByTagName('html')[0].addEventListener('mousemove', mouseMoveFn);
      // 监听手指离开事件
      document.getElementsByTagName('html')[0].addEventListener('mouseup', mouseUpFn);
    }
  }, [mouseMoveStata]);
  useEffect(() => {
    // 根据滑块宽度计算可拖动最大宽度
    setMaxwidth(dragRef.current.clientWidth - moveRef.current.clientWidth);
  }, []);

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
        <Form.Item className={styles.loginLastRow} label=" " colon={false}>
          <div ref={dragRef} className={styles.drag_wrapper}>
            <div ref={dragBgRef} className={styles.drag_bg} />
            <div ref={dragTextRef} className={styles.drag_text}>
              {confirmWords}
            </div>
            <div
              ref={moveRef}
              onMouseDown={mousedownFn}
              className={`${styles.handler} ${styles.handler_bg} ${
                confirmSuccess ? styles.handler_ok_bg : ''
              }`}
            />
          </div>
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
