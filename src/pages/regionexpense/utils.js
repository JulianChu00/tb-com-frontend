// 是否是安徽大区
export const isAHRegion = (depts) => {
    const AHregion = depts.find((it) => it.deptId == 202) || null;
    if (AHregion) return true
    return false
}