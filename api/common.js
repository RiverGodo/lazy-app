import request from "@/common/request"

/** 上传文件 */
export const UploadApi = "/sys/file/upload"

/** 获取菜单 */
export function getMenu(data) {
  return request({
    url: "/sys/module/getMenuByRoleList",
    method: "post",
	isLoading: false ,
    data
  })
}

/** 获取页面配置 */
export function getPageConfig(data) {
  return request({
    url: "/sys/pageConfig/getByPageNo",
    method: "post",
	isLoading: true ,
    data
  })
}

/** 获取全局配置 */
export function getGlobalConfig() {
  return request({
    url: "",
    method: "post",
	isLoading: false ,
    data: {}
  })
}