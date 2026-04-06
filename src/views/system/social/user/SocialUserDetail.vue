<template>
  <Dialog v-model="dialogVisible" :title="t('pageLabels.p4f55ee1e68')" width="800">
    <el-descriptions :column="1" border>
      <el-descriptions-item :label="t('pageLabels.pf644555030')" min-width="160">
        <dict-tag :type="DICT_TYPE.SYSTEM_SOCIAL_TYPE" :value="detailData.type" />
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p90542e0a36')" min-width="120">
        {{ detailData.nickname }}
      </el-descriptions-item>
      <el-descriptions :label="t('pageLabels.p2b78f76f26')" min-width="120">
        <el-image :src="detailData.avatar" class="h-30px w-30px" />
      </el-descriptions>
      <el-descriptions-item :label="t('pageLabels.p7bfda319fd')" min-width="120">
        {{ detailData.token }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.pfbd1a4d138')" min-width="120">
        <el-input
          v-model="detailData.rawTokenInfo"
          :autosize="{ maxRows: 20 }"
          :readonly="true"
          type="textarea"
        />
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p499d92f57d')" min-width="120">
        <el-input
          v-model="detailData.rawUserInfo"
          :autosize="{ maxRows: 20 }"
          :readonly="true"
          type="textarea"
        />
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p68fce9f549')" min-width="120">
        {{ detailData.code }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p4997a6a3cc')" min-width="120">
        {{ detailData.state }}
      </el-descriptions-item>
    </el-descriptions>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import * as SocialUserApi from '@/api/system/social/user'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const dialogVisible = ref(false) // 弹窗的是否展示
const detailLoading = ref(false) // 表单的加载中
const detailData = ref({} as SocialUserApi.SocialUserVO) // 详情数据

/** 打开弹窗 */
const open = async (id: number) => {
  dialogVisible.value = true
  // 设置数据
  try {
    detailData.value = await SocialUserApi.getSocialUser(id)
  } finally {
    detailLoading.value = false
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>
