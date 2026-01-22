<script>
	// 18010349437 Aa@123456  15303487303  18103428354
	// 18334795604   La@123456
	// 司机  15935125691   Aa@123456   众联司机


	// 承运商：顺丰物流有限公司  sfwlcys/ Eosine2023
	// 客户： 南疆碳素客户4  njtskh41/ Eosine2023
	// 司机：李鹏 17835112843/ Eosine2023
	// 供应商： 南疆碳素供应商4 njtsgys41/ Eosine2023
	// 客户： 南疆碳素供应商4  njtskh41/ Eosine2023

	// 司机：杨幂 15234079650   Eosine2023
	
	


	export default {
		globalData: {
			BaseURL: "http://120.48.123.183/",  // 我找车 测试
			// BaseURL: "http://120.48.14.220/",  // 我找车 正式
			
			// BaseURL: "http://120.48.123.183:8886/",  // 天山
			// BaseURL: "http://120.48.14.220/",  // 我找车正式环境
			// BaseURL: "http://8.130.143.184:9001/",  // 众联测试
			// BaseURL: "http://124.70.8.81:8001/",  //众联生产
			// BaseURL: "https://www.lazhiyun.com/",
			// BaseURL: "http://121.37.86.183:8074/", // 天山
			
			systemName: '智运' ,
			// systemName: '我找车' ,
			sysCode:'LAZY', // 'WZC' , ''  , 'LAZY' , 
			// sysCode:'WZC', // 'WZC' , ''  , 'LAZY' ,
			appType: '1', // 0 货主 ，  1 司机 承运商
			
			Token: "",
			UserId: "",
			Account: "",
			userInfo: null,
			CarConfig: "",
			menuConfig: [],
			activeMenuID:  null , // 当前处于激活状态下的菜单id和页面id
			linkMenu:{}, // 打开外部链接的菜单配置
			
			userType: '', //用户类型
			isCodeLogin:true,  //验证码登录功能 ，true 是显示
			allMenus:{
				tab01:[],
				tab02:[],
				tab03:[],
				tab04:[],
			},
		},
		onLaunch: function() {
			// uni.clearStorage()
		},
		onShow: function() {},
		onHide: function() {}
	}
</script>

<style>
	/*每个页面公共css */
</style>

<style lang="scss">
	@import "./uni_modules/vk-uview-ui/index.scss";

	body {
		// background-color: #EEF2F6;
		background-color: #F3F3F3;
	}

	.customCheckbox-image {
		width: 40rpx;
		height: 40rpx;
	}
</style>