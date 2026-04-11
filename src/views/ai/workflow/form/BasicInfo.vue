<template>
  <el-form ref="formRef" :model="modelData" :rules="formRules" label-width="120px">
    <el-row>
      <el-col :span="24">
        <el-form-item :label="t('ai.u.flowKey')" prop="code">
          <el-input v-model="modelData.code" :placeholder="t('ai.u.enterFlowKey')" />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item :label="t('ai.u.flowName')" prop="name">
          <el-input v-model="modelData.name" :placeholder="t('ai.u.enterFlowName')" />
        </el-form-item>
      </el-col>
      <el-col :span="24">
        <el-form-item :label="t('ai.pgForm.status')" prop="status">
          <el-select v-model="modelData.status" :placeholder="t('ai.pgForm.statusPlaceholder')">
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
        <el-form-item :label="t('ai.pgForm.remark')" prop="remark">
          <el-input v-model="modelData.remark" :rows="2" type="textarea" :placeholder="t('ai.pgForm.remarkPlaceholder')" />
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
