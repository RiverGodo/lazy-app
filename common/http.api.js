let hotSearchUrl = '/ebapi/store_api/hot_search';
let indexUrl = '/auth/check/login';
let menuUrl = '/sys/module/getMenuByRoleList'
const configUrl = '/sys/pageConfig/getByPageNo';
const userInfoUrl = '/sys/user/getUserAccountInfo';
const driverStatusURL = '/tms/shortfallWork/getDriverStatus';
import axios from '@/common/axios.js'
// 此处第二个参数vm，就是我们在页面使用的this，你可以通过vm获取vuex等操作，更多内容详见uView对拦截器的介绍部分：

const install = (Vue, vm) => {
	// 此处没有使用传入的params参数
	// let getSearch = (params = {}) => uni.$u.get(hotSearchUrl, {
	// 	id: 2
	// });
	// // 此处使用了传入的params参数，一切自定义即可
	// let getInfo = (params = {}) => uni.$u.post(indexUrl, params);
	// // 将各个定义的接口名称，统一放进对象挂载到vm.$u.api(因为vm就是this，也即this.$u.api)下
	// uni.$u.api = {getSearch, getInfo};
	let getUserToken = (params = {}) => {
		 // delete params.APASSWORD
		return axios(indexUrl, params, 'POST',false);
	}
	let getUserMenu = (params = {}) => axios(menuUrl, params, 'POST');
	let getConifg = (params = {}) => axios(configUrl, params, 'POST' , true );
	let getUserInfo = (params = {}) => axios(userInfoUrl, {}, 'POST'  );
	let getDriverStatus = (params = {}) => axios(driverStatusURL, {}, 'POST'  );
	console.log( uni );
	uni.$u.api = {getUserToken, getUserMenu , getConifg ,getUserInfo, getDriverStatus};
	
}

export default {
	install
}