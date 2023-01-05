/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:35
 * @LastEditTime: 2022-07-19 18:40:33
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
    '/uncheck': {
      target: 'http://10.35.2.59:8888/web',
      // target: 'http://10.35.2.61:8888/web',
      // target: 'http://172.25.7.193:8888',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
    '/system': {
      target: 'http://10.35.2.59:8888/web',
      // target: 'http://10.35.2.61:8888/web',
      // target: 'http://172.25.7.193:8888',

      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
    '/logistics': {
      target: 'http://10.35.2.59:8888/web',
      // target: 'http://10.35.2.61:8888/web',
      // target: 'http://172.25.7.193:8888',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
    '/fileStorage': {
      target: 'http://10.35.2.59:8888/web',
      // target: 'http://10.35.2.61:8888/web',
      // target: 'http://172.25.7.193:8888',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
  },
  test: {
    '/uncheck': {
      target: 'http://10.35.2.61:8888',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
    '/system': {
      target: 'http://10.35.2.61:8888',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },

  },
  pre: {
    '/uncheck': {
      target: 'http://10.35.2.61:8888',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },
    '/system': {
      target: 'http://10.35.2.61:8888',
      changeOrigin: true,
      pathRewrite: { '^': '' },
    },

  },
};
