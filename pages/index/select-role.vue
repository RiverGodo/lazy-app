<template>
	<view class="login-header">
		<view class="mt-40 header-top">
			<view class="top-title">
				请选择角色
			</view>
			<view class="sub-title">
				您可以成为以下角色，不同的角色对应不同的权限，请认真选择。
			</view>
		</view>
		<view class="role-item" v-for="item in roleList" :class="userType==  item.id ? 'role-active' :''" @click=" userType = item.id ">
			<view class="role-title mb-10">
				<text class="role-name"> {{ item.name }}  </text>
				<text class="pl-10">  {{ item.do }} </text>
			</view>
			
			<view class="role-desc">
				<view class="mb-20">
					{{ item.desc }}
				</view> 
				<u-icon name="checkmark-circle-fill"  size="38" v-if="userType==  item.id " ></u-icon>
				<u-icon name="checkmark-circle"  size="38" v-else></u-icon>
			</view>
			
			<image :src="item.icon" mode="" class="role-icon"></image>

		</view>

		<u-button type="primary" shape="circle" @click=" $u.debounce(nextEvent(), 2000) "
			class="login-btn">下一步</u-button>
	</view>
</template>

<script setup>
	import {
		onLoad,
		onShow
	} from '@dcloudio/uni-app'
	import {
		ref,
		reactive,
		computed,
		getCurrentInstance,
		watch
	} from 'vue';
	
	const userType = ref(null);
	
	const roleList = ref([
		{
			name:'承运商',
			id:2,
			desc:'认证材料：身份证，公司信息',
			icon:'/static/login/car.png',
			do:'通过认证后可进行抢单竞价',
		},
		{
			name:'司机',
			id:1,
			desc:'认证材料：身份证，驾驶证',
			icon:'/static/login/rw.png',
			do: '通过认证后可进行接单运输',
		},
	])
	
	const {
		appContext: {
			config: {
				globalProperties: global
			}
		}
	} = getCurrentInstance();
	
	onLoad(() => {
		getRoleList()
	})
	const nextEvent = () => {
		if(!userType.value) return global.$_showToast('请选择角色')
		uni.navigateTo({
			url:'./register?userType='+userType.value
		})
	}
	
	// 1-司机，2-承运商，4-客商
	
	const getRoleList = ()=>{
		let Verify = "/sys/config/getList"
		let data = { MODULETYPE: "APPCONFIG", VTYPE:'SYSCONFIG' };
		global.$axios(Verify, data, 'POST',true).then((res) => {
			let roleArr = res.RESULT.filter(i=> i.CONFIGKEY== "APP_REGISTER_TYPE" )
			if(roleArr.length){
				let roleID= roleArr[0].CONFIGVALUE;
				let newroleList = roleList.value.filter(i=> roleID.includes(i.id) )
				roleList.value = newroleList
				if(newroleList.length == 1){
					userType.value = 	newroleList[0].id
				}
			}
		});
	}
	
	
</script>

<style lang="scss" scoped>
	.page {
		.version {
			width: 100%;
			text-align: center;
			position: absolute;
			bottom: 20rpx;

			.text {
				color: $u-type-info-dark;
			}

			.text-bq {
				font-size: 24rpx;
				color: $u-type-info-dark;
			}
		}
	}

	.regi-btn {
		/* bottom: -20; */
		margin-bottom: 10rpx;
		margin-right: 18%;
		/* margin-left: 10rpx; */
		background: #1864F8;
		box-shadow: 0rpx 3rpx 24rpx 0rpx rgba(24, 97, 239, 0.47);
	}
	
	.role-item{
		width: 650rpx;
		margin-left: 50rpx;
		border: 2rpx solid #aaa;
		margin-bottom: 100rpx;
		padding: 30rpx;
		border-radius: 30rpx;
		position: relative;
		.role-name{
			font-size: 40rpx;
			font-weight: 600;;
		}
		.role-desc{
			color: $desc-color;
		}
		.role-icon{
			height: 150rpx;
			width: 150rpx;
			position: absolute;
			right: 20rpx;
			bottom: 10rpx;
		}
	}
	.role-active{
		.role-desc{
			color: $primary;
		}
		border: 2rpx solid $primary;
	}
	
	.header-top{
		width: 600rpx;
		margin-left: 55rpx;
		margin-bottom: 80rpx;
		.top-title{
			font-size: 48rpx;
			color: #333;
			font-weight: 600;;
		}
	}
	
	.login-btn{
		width: 650rpx;
		margin-left: 50rpx!important;
	}
</style>