<template>
  <el-form ref="formRef" :model="modelData" :rules="formRules" label-width="120px">
    <el-row>
      <el-col :span="24">
        <el-form-item :label="t('pageLabels.p11c83e06ad')" prop="code">
          <el-input v-model="modelData.code" :placeholder="t('pageLabels.paee78752d7')" />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item :label="t('pageLabels.p323a83058b')" prop="name">
          <el-input v-model="modelData.name" :placeholder="t('pageLabels.pe9399a1359')" />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
          <el-select v-model="modelData.status" :placeholder="t('pageLabels.pdba277df58')">
            <el-option
              v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item :label="t('pageLabels.pe0361480e3')" prop="remark">
          <el-input v-model="modelData.remark" :rows="2" type="textarea" :placeholder="t('pageLabels.p57e709d957')" />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
<script lang="ts" setup>
import { FormRules } from 'element-plus'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const modelData = defineModel<any>()

const formRef = ref() // 表单 Ref
const formRules = reactive<FormRules>({
  code: [{ required: true, message: '流程标识不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '流程名称不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})

/** 表单校验 */
const validate = async () => {
  await formRef.value?.validate()
}
defineExpose({
  validate
})
</script>
