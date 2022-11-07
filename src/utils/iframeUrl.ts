import env from "./env";

// 报表iframe 链接
const baseUrl = 'https://bireport.tianbang.com:8066'; // 生产环境域名 https://bireport.tianbang.com:8066
const urlMap = {
    localhost: {
        order:
            `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E7%2589%25A9%25E6%25B5%2581%25E8%25AE%25A2%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        transport: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E8%25BF%2590%25E8%25BE%2593%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        生猪运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E7%2594%259F%25E7%258C%25AA%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        饲料运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E9%25A5%25B2%25E6%2596%2599%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        冷链运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E9%25A3%259F%25E5%2593%2581%25E5%2586%25B7%25E9%2593%25BE%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`
    },
    dev: {
        order:
            `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E7%2589%25A9%25E6%25B5%2581%25E8%25AE%25A2%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        transport: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E8%25BF%2590%25E8%25BE%2593%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        生猪运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E7%2594%259F%25E7%258C%25AA%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        饲料运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E9%25A5%25B2%25E6%2596%2599%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        冷链运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E9%25A3%259F%25E5%2593%2581%25E5%2586%25B7%25E9%2593%25BE%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`
    },
    test: {
        order:
            `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E7%2589%25A9%25E6%25B5%2581%25E8%25AE%25A2%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        transport: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E8%25BF%2590%25E8%25BE%2593%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        生猪运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E7%2594%259F%25E7%258C%25AA%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        饲料运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E9%25A5%25B2%25E6%2596%2599%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        冷链运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TEST%252FPC%252Fwuliu%252F%25E9%25A3%259F%25E5%2593%2581%25E5%2586%25B7%25E9%2593%25BE%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`
    },
    prod: {
        order:
            `${baseUrl}/webroot/decision/view/form?ref_c=5ce5a5b7-cfc7-47e5-8484-164303dc924e&viewlet=2022_TB%252FPC%252Fwuliu%252F%25E7%2589%25A9%25E6%25B5%2581%25E8%25AE%25A2%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        transport: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E8%25BF%2590%25E8%25BE%2593%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
        生猪运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E7%2594%259F%25E7%258C%25AA%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        饲料运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E9%25A5%25B2%25E6%2596%2599%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`,
        冷链运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E9%25A3%259F%25E5%2593%2581%25E5%2586%25B7%25E9%2593%25BE%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875`
    },
}
export const iframeSrcObj = urlMap[env];