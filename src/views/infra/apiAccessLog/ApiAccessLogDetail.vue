<template>
  <Dialog v-model="dialogVisible" :max-height="500" :scroll="true" :title="t('pageLabels.p4f55ee1e68')" width="800">
    <el-descriptions :column="1" border>
      <el-descriptions-item :label="t('pageLabels.p4215760e35')" min-width="120">
        {{ detailData.id }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p71654a4d96')">
        {{ detailData.traceId }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p6c19fe0177')">
        {{ detailData.applicationName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p55c26aba77')">
        {{ detailData.userId }}
        <dict-tag :type="DICT_TYPE.USER_TYPE" :value="detailData.userType" />
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.pcde99f3375')">
        {{ detailData.userIp }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p8a04157523')">
        {{ detailData.userAgent }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.pe0d15ee300')">
        {{ detailData.requestMethod }} {{ detailData.requestUrl }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p1f9ac54b15')">
        {{ detailData.requestParams }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p93f50e280b')">
        {{ detailData.responseBody }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.pe8b5eda03a')">
        {{ formatDate(detailData.beginTime) }} ~ {{ formatDate(detailData.endTime) }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p94b035f8ef')">{{ detailData.duration }} ms</el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p99d2f412b1')">
        <div v-if="detailData.resultCode === 0">正常</div>
        <div v-else-if="detailData.resultCode > 0">
          失败 | {{ detailData.resultCode }} | {{ detailData.resultMsg }}
        </div>
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p301c995f6d')">
        {{ detailData.operateModule }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p6116e6e056')">
        {{ detailData.operateName }}
      </el-descriptions-item>
      <el-descriptions-item :label="t('pageLabels.p6116e6e056')">
        <dict-tag :type="DICT_TYPE.INFRA_OPERATE_TYPE" :value="detailData.operateType" />
      </el-descriptions-item>
    </el-descriptions>
  </Dialog>
</template>

<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import * as ApiAccessLog from '@/api/infra/apiAccessLog'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ApiAccessLogDetail' })

const dialogVisible = ref(false) // 弹窗的是否展示
const detailLoading = ref(false) // 表单地加载中
const detailData = ref({} as ApiAccessLog.ApiAccessLogVO) // 详情数据

/** 打开弹窗 */
const open = async (data: ApiAccessLog.ApiAccessLogVO) => {
  dialogVisible.value = true
  // 设置数据
  detailLoading.value = true
  try {
    detailData.value = data
  } finally {
    detailLoading.value = false
  }
}

defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>
