<template>
  <el-image
    src="https://shopro.sheepjs.com/admin/static/images/shop/decorate/couponCardStyle.png"
  />
</template>
<script setup lang="ts">
import { UserCouponProperty } from './config'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


/** 用户卡券 */
defineOptions({ name: 'UserCoupon' })
// 定义属性
defineProps<{ property: UserCouponProperty }>()
</script>

<style scoped lang="scss"></style>
