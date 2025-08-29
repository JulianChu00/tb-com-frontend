/*
 * @Description: Login 页面（支持 URL token 免登 + 钉钉免登 + 账号密码登录）
 * @Autor: zsf
 * @Date: 2022-01-14 14:24:58
 * @LastEditTime: 2025-08-29
 */
import React, { useEffect, useRef, useState } from 'react';
import { Form, Input, Button, message, Spin } from 'antd';
import styles from './loginStyle.less';
import { getEncryptKey, secretLogin, getUserIdByCode } from '@/services/User';
import { history, useModel, request } from 'umi';
import { queryCurrentUserMenus } from '@/services/Common';
import { setToken } from '@/utils/session';
import { encryption } from '@/utils/utils';
import { PWD_REGEX, CORPID, REDIRECT_URI } from '@/utils/common';
import * as dd from 'dingtalk-jsapi';

const Login = (props: any) => {
  const { username, orderNo } = history.location.query;
  const { initialState, setInitialState } = useModel('@@initialState');
  const [loading, setLoading] = useState(false);
  const [beginClientX, setBeginClientX] = useState(0);
  const [maxwidth, setMaxwidth] = useState('');
  const [mouseMoveStata, setMouseMoveStata] = useState(false);
  const [confirmSuccess, setConfirmSuccess] = useState(false);
  const [confirmWords, setConfirmWords] = useState('拖动滑块验证');
  const [isNOPwd, setIsNOPwd] = useState(null);
  const dragRef = useRef<any>();
  const moveRef = useRef<any>();
  const dragTextRef = useRef<any>();
  const dragBgRef = useRef<any>();

  // ============ 新增：URL token 免登录 ============
  useEffect(() => {
    let portalToken = null;

    if (window.location.search) {
      // 正常 query 参数
      const params = new URLSearchParams(window.location.search);
      portalToken = params.get('token');
    } else if (window.location.hash.includes('?')) {
      // hash 路由里的 query 参数
      const hash = window.location.hash.split('?')[1]; // 取 ? 后面的内容
      const params = new URLSearchParams(hash);
      portalToken = params.get('token');
    }

    console.log(portalToken, 'portalToken');

    if (portalToken) {
      setLoading(true);
      request('/uncheck/portalLogin', {
        method: 'GET',
        params: { token: portalToken },
      })
        .then((res: any) => {
          if (res?.code === 200 && res?.token) {
            setToken(res.token);
            sessionStorage.setItem('isLogin', 'isLogin');
            message.success('免登录成功');

            // 确保 token 已经生效，再获取用户信息
            setTimeout(() => {
              fetchUserInfo().then(() => {
                history.push('/index');
              });
            }, 0);
          } else {
            message.error(res?.msg || '免登录失败，请手动登录');
          }
        })

        .catch((err) => {
          message.error('免登录失败：' + err.message);
        })
        .finally(() => setLoading(false));
    }
  }, []);
  // ============ 钉钉免登录 ============
  const dingLogin = () => {
    if (dd.env.platform === 'notInDingTalk') {
      const { authCode, orderNo } = history.location.query;
      if (authCode) getDingTalkUserFn(authCode, orderNo);
      return;
    }
    dd.ready(() => {
      dd.runtime.permission.requestAuthCode({
        corpId: CORPID,
        onSuccess: (result) => {
          if (dd.env.platform === 'android' || dd.env.platform === 'ios') {
            getDingTalkUserFn(result.code, orderNo);
            return;
          }
          dd.biz.util.openLink({
            url: `${REDIRECT_URI}?authCode=${result.code}&orderNo=${orderNo}`,
            onSuccess: () => dd.biz.navigation.close(),
            onFail: (err) => message.error(JSON.stringify(err)),
          });
        },
        onFail: (err) => message.error(JSON.stringify(err)),
      });
    });
  };
  const getDingTalkUserFn = (code: string, orderNo?: string) => {
    getUserIdByCode({ code }).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '登录失败');
        setLoading(false);
        setIsNOPwd(null);
        return;
      }
      setLoading(false);
      setToken(res.token);
      message.success('登录成功');
      sessionStorage.setItem('isLogin', 'isLogin');
      fetchUserInfo();
      if (orderNo) {
        history.push(`/logistics/order/dispatch?from=orderList&orderNo=${orderNo}`);
      } else {
        history.push('/index');
      }
    });
  };
  // ============ 表单登录 ============
  const onFinish = async (values: any) => {
    if (!confirmSuccess && !values.isNOPwd) return;
    setLoading(true);
    const { username: name, password } = values;
    const { data } = await getEncryptKey({});
    const params = { username: name, password: encryption(data, password) };
    secretLogin(params).then((res: any) => {
      if (res.code === 200 && res.token) {
        setToken(res.token);
        message.success('登录成功');
        localStorage.setItem('isDefPwd', !PWD_REGEX.test(password) && res.token ? 'true' : 'false');
        sessionStorage.setItem('isLogin', 'isLogin');
        fetchUserInfo();
        history.push('/index');
      } else {
        message.error(res.msg || '登录失败');
        setIsNOPwd(null);
      }
      setLoading(false);
    });
  };

  // ============ 拉取用户信息 ============
  const fetchUserInfo = async () => {
    const currentUser = await initialState?.fetchUserInfo?.();
    if (currentUser) {
      const menus = await queryCurrentUserMenus();
      setInitialState({ ...initialState, currentUser, menuData: menus });
    }
  };

  // ============ 滑块验证相关 ============
  const mousedownFn = (e: any) => {
    if (!confirmSuccess) {
      e?.preventDefault?.();
      setMouseMoveStata(true);
      setBeginClientX(e.clientX);
    }
  };
  const successFunction = () => {
    setConfirmSuccess(true);
    setConfirmWords('验证通过');
    document.documentElement.removeEventListener('mousemove', mouseMoveFn);
    document.documentElement.removeEventListener('mouseup', mouseUpFn);
    document.documentElement.removeEventListener('touchmove', touchMoveFn);
    document.documentElement.removeEventListener('touchend', touchEndFn);
    dragTextRef.current.style.color = '#fff';
    moveRef.current.style.left = maxwidth + 'px';
    dragBgRef.current.style.width = maxwidth + 'px';
  };
  const mouseMoveFn = (e: any) => {
    if (mouseMoveStata) {
      let width = e.clientX - beginClientX;
      if (width > 0 && width <= maxwidth) {
        moveRef.current.style.left = width + 'px';
        dragBgRef.current.style.width = width + 'px';
      } else if (width > maxwidth) successFunction();
    }
  };
  const mouseUpFn = (e: any) => {
    setMouseMoveStata(false);
    const width = e.clientX - beginClientX;
    if (width < maxwidth) {
      moveRef.current.style.left = 0 + 'px';
      dragBgRef.current.style.width = 0 + 'px';
    }
    document.documentElement.removeEventListener('mousemove', mouseMoveFn);
    document.documentElement.removeEventListener('mouseup', mouseUpFn);
  };
  const touchstartFn = (e: any) => {
    if (!confirmSuccess) {
      e?.preventDefault?.();
      setMouseMoveStata(true);
      setBeginClientX(e.targetTouches[0].clientX);
    }
  };
  const touchMoveFn = (e: any) => {
    if (mouseMoveStata) {
      const width = e.targetTouches[0].clientX - beginClientX;
      if (width > 0 && width <= maxwidth) {
        moveRef.current.style.left = width + 'px';
        dragBgRef.current.style.width = width + 'px';
      } else if (width > maxwidth) successFunction();
    }
  };
  const touchEndFn = (e: any) => {
    setMouseMoveStata(false);
    const width = e.changedTouches[0].clientX - beginClientX;
    if (width < maxwidth) {
      moveRef.current.style.left = 0 + 'px';
      dragBgRef.current.style.width = 0 + 'px';
    }
  };

  useEffect(() => {
    document.documentElement.removeEventListener('mousemove', mouseMoveFn);
    document.documentElement.removeEventListener('mouseup', mouseUpFn);
    document.documentElement.removeEventListener('touchmove', touchMoveFn);
    document.documentElement.removeEventListener('touchend', touchEndFn);
    if (mouseMoveStata) {
      document.documentElement.addEventListener('mousemove', mouseMoveFn);
      document.documentElement.addEventListener('mouseup', mouseUpFn);
      document.documentElement.addEventListener('touchmove', touchMoveFn);
      document.documentElement.addEventListener('touchend', touchEndFn);
    }
  }, [mouseMoveStata]);

  useEffect(() => {
    setMaxwidth(dragRef?.current?.clientWidth - moveRef?.current?.clientWidth);
    dingLogin();
  }, []);

  useEffect(() => {
    setIsNOPwd(username ? '1' : null);
    if (username) {
      onFinish({ username, password: '', isNOPwd: '1' });
    }
  }, [username]);

  // ============ 渲染 ============
  return (
    <div className={styles.loginContent}>
      {isNOPwd ? (
        <Spin tip="自动登录中..." />
      ) : (
        <Form
          name="basic"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 16 }}
          className={styles.loginForm}
          onFinish={onFinish}
          autoComplete="off"
          initialValues={{ username }}
        >
          <Form.Item
            label="账号"
            name="username"
            rules={[{ required: true, message: '请输入你的账号' }]}
          >
            <Input placeholder="请输入工号登录" />
          </Form.Item>
          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, message: '请输入你的密码' }]}
            className={styles.loginLastRow}
          >
            <Input.Password placeholder="默认密码为手机号" />
          </Form.Item>
          <Form.Item className={styles.loginLastRow} label=" " colon={false}>
            <div ref={dragRef} className={styles.drag_wrapper}>
              <div ref={dragBgRef} className={styles.drag_bg} />
              <div ref={dragTextRef} className={styles.drag_text}>{confirmWords}</div>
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
          <Form.Item wrapperCol={{ offset: 6, span: 16 }}>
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
