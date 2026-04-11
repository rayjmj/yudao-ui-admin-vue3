<template>
  <el-form label-width="80px" :model="formData" :rules="rules">
    <el-form-item :label="t('mall.u.yeMianMiaoShu')" prop="description">
      <el-input
        type="textarea"
        v-model="formData!.description"
        :placeholder="t('mall.u.yongHuTongGuoWeiXinFenXiangGeiPengYouShiHuiZiDongXianShiYeMianMiaoShu')"
      />
    </el-form-item>
    <el-form-item :label="t('mall.u.beiJingYanSe')" prop="backgroundColor">
      <ColorInput v-model="formData!.backgroundColor" />
    </el-form-item>
    <el-form-item :label="t('mall.u.beiJingTuPian')" prop="backgroundImage">
      <UploadImg v-model="formData!.backgroundImage" :limit="1">
        <template #tip>建议宽度 750px</template>
      </UploadImg>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { PageConfigProperty } from './config'
import { useVModel } from '@vueuse/core'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// 导航栏属性面板
defineOptions({ name: 'PageConfigProperty' })
// 表单校验
const rules = {}

const props = defineProps<{ modelValue: PageConfigProperty }>()
const emit = defineEmits(['update:modelValue'])
const formData = useVModel(props, 'modelValue', emit)
</script>

<style scoped lang="scss"></style>
