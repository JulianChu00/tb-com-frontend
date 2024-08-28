/*
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-14 14:24:58
 * @LastEditTime: 2024-08-28 18:53:36
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Form, Input, Button, message, Spin } from 'antd';
import styles from './loginStyle.less';
import { getEncryptKey, secretLogin } from '@/services/User';
import { history, useModel } from 'umi';
import { queryCurrentUserMenus } from '@/services/Common';
import { setToken } from '@/utils/session';
import { encryption } from '@/utils/utils';
import { PWD_REGEX } from '@/utils/common';
import { CORPID, REDIRECT_URI } from '@/utils/common';
import * as dd from 'dingtalk-jsapi';
import { getUserIdByCode } from '@/services/User';

const Login = (props: any) => {
  const { username, transportOrderNo } = history.location.query;
  const { initialState, setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState(false);
  const [beginClientX, setBeginClientX] = useState(0);
  const [maxwidth, setMaxwidth] = useState('');
  const [mouseMoveStata, setMouseMoveStata] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState(false);
  const [confirmWords, setConfirmWords] = useState('拖动滑块验证');
  const [isNOPwd, setIsNOPwd] = useState(null);
  const dragRef = useRef();
  const moveRef = useRef();
  const dragTextRef = useRef();
  const dragBgRef = useRef();

  // 钉钉跳转浏览器打开 免登
  const dingLogin = () => {
    // 非钉钉环境打开
    if (dd.env.platform === 'notInDingTalk') {
      const { authCode, transportOrderNo } = history.location.query;
      if (authCode) {
        getDingTalkUserFn(authCode, transportOrderNo);
      }
      return;
    }
    // 钉钉免密登录
    dd.ready(() => {
      // dd.ready参数为回调函数，在环境准备就绪时触发，jsapi的调用需要保证在该回调函数触发后调用，否则无效。
      dd.runtime.permission.requestAuthCode({
        corpId: CORPID,
        onSuccess: function (result) {
          alert(dd.env.platform);
          if (dd.env.platform === 'android' || dd.env.platform === 'ios') {
            getDingTalkUserFn(result.code, transportOrderNo);
            return;
          }
          dd.biz.util.openLink({
            url: `${REDIRECT_URI}?authCode=${result.code}&transportOrderNo=${transportOrderNo}`, //要打开链接的地址
            onSuccess: function (res) {
              dd.biz.navigation.close();
            },
            onFail: function (err) {},
          });
        },
        onFail: function (err) {
          alert(JSON.stringify(err));
          message.info(err);
        },
      });
    });
  };
  const getDingTalkUserFn = (code: string, transportOrderNo: string | undefined) => {
    getUserIdByCode({ code }).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '登录失败');
        setLoading(false);
        setIsNOPwd(null);
        return;
      }
      setLoading(false);
      if (transportOrderNo) {
        history.push(
          `/logistics/transportOrder/transportOrderDetail?from=transportOrder&transportOrderNo=${transportOrderNo}`,
        );
      } else {
        history.push('/index');
      }
      setToken(res.token);
      message.success('登录成功');
      sessionStorage.setItem('isLogin', 'isLogin');
      fetchUserInfo();
    });
  };
  const onFinish = async (values: any) => {
    if (!confirmSuccess && !values.isNOPwd) return;
    setLoading(true);
    const { username: name, password } = values;
    const { data } = await getEncryptKey({});
    const params = {
      username: name,
      password: encryption(data, password),
    };
    secretLogin(params).then((res: any) => {
      if (res.code === 200 && res.token) {
        setLoading(false);
        history.push('/index');
        setToken(res.token);
        message.success('登录成功');
        // 弱口令的密码就要强制修改密码去
        localStorage.setItem('isDefPwd', !PWD_REGEX.test(password) && res.token ? 'true' : 'false');
        sessionStorage.setItem('isLogin', 'isLogin');
        fetchUserInfo();
      } else {
        message.error(res.msg || '登录失败');
        setLoading(false);
        setIsNOPwd(null);
      }
    });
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
  // mousedown事件
  const mousedownFn = (e: any) => {
    if (!confirmSuccess) {
      e?.preventDefault?.(); //阻止文字选中等 浏览器默认事件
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
    document.getElementsByTagName('html')[0].removeEventListener('touchmove', touchMoveFn);
    document.getElementsByTagName('html')[0].removeEventListener('touchend', touchEndFn);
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
  // touchstart 事件
  const touchstartFn = (e: any) => {
    if (!confirmSuccess) {
      e?.preventDefault?.(); // 阻止文字选中等 浏览器默认事件
      setMouseMoveStata(true);
      setBeginClientX(e.targetTouches[0].clientX);
    }
  };
  // touchmove 事件
  const touchMoveFn = (e: any) => {
    if (mouseMoveStata) {
      const width = e.targetTouches[0].clientX - beginClientX;
      if (width > 0 && width <= maxwidth) {
        moveRef.current.style.left = width + 'px';
        dragBgRef.current.style.width = width + 'px';
      } else if (width > maxwidth) successFunction();
    }
  };
  // touchend 事件
  const touchEndFn = (e: any) => {
    setMouseMoveStata(false);
    const width = e.changedTouches[0].clientX - beginClientX;
    if (width < maxwidth) {
      moveRef.current.style.left = 0 + 'px';
      dragBgRef.current.style.width = 0 + 'px';
    }
  };
  useEffect(() => {
    document.getElementsByTagName('html')[0].removeEventListener('mousemove', mouseMoveFn);
    document.getElementsByTagName('html')[0].removeEventListener('mouseup', mouseUpFn);
    document.getElementsByTagName('html')[0].removeEventListener('touchmove', touchMoveFn);
    document.getElementsByTagName('html')[0].removeEventListener('touchend', touchEndFn);
    if (mouseMoveStata) {
      // 监听手指的触摸事件
      document.getElementsByTagName('html')[0].addEventListener('mousemove', mouseMoveFn);
      // 监听手指离开事件
      document.getElementsByTagName('html')[0].addEventListener('mouseup', mouseUpFn);
      document.getElementsByTagName('html')[0].addEventListener('touchmove', touchMoveFn);
      document.getElementsByTagName('html')[0].addEventListener('touchend', touchEndFn);
    }
  }, [mouseMoveStata]);
  useEffect(() => {
    // 根据滑块宽度计算可拖动最大宽度
    setMaxwidth(dragRef?.current?.clientWidth - moveRef?.current?.clientWidth);
    dingLogin();
  }, []);
  useEffect(() => {
    setIsNOPwd(username ? '1' : null);
    if (username) {
      onFinish({
        username,
        password: '',
        isNOPwd: '1',
      });
    }
  }, [username]);

  return (
    <div className={styles.loginContent}>
      {isNOPwd ? (
        <Spin tip="自动登录中..."></Spin>
      ) : (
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
          autoComplete="off"
          initialValues={{
            username: username,
            // 'password': 'admin123'
          }}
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
                onTouchStart={touchstartFn}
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
      )}
    </div>
  );
};
export default Login;
