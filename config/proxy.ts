/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:35
 * @LastEditTime: 2022-07-07 10:48:31
 */
/*
 * @description:
 * @param:
 * @return:
 * @author: zsf
 */
/**
 * 在生产环境 代理是无法生效的，所以这里没有生产环境的配置
 * -------------------------------
 * The agent cannot take effect in the production environment
 * so there is no configuration of the production environment
 * For details, please see
 * https://pro.ant.design/docs/deploy
 */
export default {
  //  config/proxy.js  添加
  mock: {
    '/fodder/': {
      target: '/',
      changeOrigin: true,
      pathRewrite: {
        '^/fodder': '',
      },
    },
  },
  dev: {
    '/fodder': {
      target: 'http://10.35.2.7:8081',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
  },
  test: {
    '/fodder': {
      target: 'http://172.25.6.243:9301', //gxd
      // target: 'http://172.25.6.149:9301',//cz
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },

  },
  pre: {
    '/fodder': {
      target: 'http://172.25.6.243:9301', //gxd
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },

  },
};
