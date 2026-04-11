<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.training.training.peiXunMingCheng')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('crm.ui.marketing.training.training.qingShuRuPeiXunKeChengMingCheng')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.training.training.peiXunLeiXing')" prop="trainingType">
            <el-select v-model="formData.trainingType" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.marketing.training.training.oK')" :value="1" />
              <el-option :label="t('crm.ui.marketing.training.training.rGP')" :value="2" />
              <el-option :label="t('crm.ui.marketing.training.training.huLiZhiDao')" :value="3" />
              <el-option :label="t('crm.ui.marketing.training.training.qiTa')" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.contract.contract.kaiShiShiJian')" prop="startTime">
            <el-date-picker v-model="formData.startTime" type="datetime" :placeholder="t('crm.ui.contract.contract.xuanZeKaiShiShiJian')" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.contract.contract.jieShuShiJian')" prop="endTime">
            <el-date-picker v-model="formData.endTime" type="datetime" :placeholder="t('crm.ui.contract.contract.xuanZeJieShuShiJian')" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.academicEvent.academicEvent.diDian')" prop="location">
            <el-input v-model="formData.location" :placeholder="t('crm.ui.marketing.training.training.qingShuRuPeiXunDiDian')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.training.training.peiXunFeiYong')" prop="budgetAmount">
            <el-input-number v-model="formData.budgetAmount" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
      </el-form-item>
      <!-- 培训记录 -->
      <el-divider content-position="left">培训记录</el-divider>
      <el-button type="primary" plain size="small" class="mb-10px" @click="addRecord">
        <Icon icon="ep:plus" class="mr-5px" /> {{ t('crm.ui.marketing.training.training.tianJiaXueYuan') }}
      </el-button>
      <el-table :data="formData.records" border table-layout="auto">
        <el-table-column :label="t('crm.ui.marketing.academicEvent.academicEvent.yiShi')" min-width="260">
          <template #default="{ row }">
            <RemoteDoctorSelect v-model="row.doctorId" :placeholder="t('crm.ui.marketing.academicEvent.academicEvent.shuRuXingMingSouSuo')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('crm.ui.marketing.training.training.kaoHeJieGuo')" min-width="130">
          <template #default="{ row }">
            <el-select v-model="row.examResult" size="small">
              <el-option :label="t('crm.ui.marketing.training.training.weiCanKao')" :value="0" />
              <el-option :label="t('crm.ui.marketing.training.training.tongGuo')" :value="1" />
              <el-option :label="t('crm.ui.marketing.training.training.weiTongGuo')" :value="2" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="t('crm.ui.marketing.training.training.shouYuZiGe')" min-width="90" align="center">
          <template #default="{ row }">
            <el-switch v-model="row.certified" />
          </template>
        </el-table-column>
        <el-table-column :label="t('crm.ui.marketing.training.training.renZhengBianHao')" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.certNo" :placeholder="t('crm.ui.incentive.rebatePolicy.list.qingShuRu')" size="small" />
          </template>
        </el-table-column>
        <el-table-column :label="t('common.operate')" min-width="70" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" @click="formData.records.splice($index, 1)">{{ t('common.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { TrainingApi, TrainingVO } from '@/api/crm/marketing/training'
import RemoteDoctorSelect from '@/components/RemoteSelect/RemoteDoctorSelect.vue'

defineOptions({ name: 'TrainingForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, trainingType: undefined,
  startTime: undefined, endTime: undefined, location: undefined,
  budgetAmount: undefined, ownerUserId: undefined, remark: undefined,
  records: [] as any[]
})
const formRules = reactive({
  name: [{ required: true, message: '培训名称不能为空', trigger: 'blur' }],
  trainingType: [{ required: true, message: '培训类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const addRecord = () => {
  formData.value.records.push({ doctorId: undefined, examResult: 0, certified: false, certNo: '', remark: '' })
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await TrainingApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as TrainingVO
    if (formType.value === 'create') {
      await TrainingApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await TrainingApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, trainingType: undefined,
    startTime: undefined, endTime: undefined, location: undefined,
    budgetAmount: undefined, ownerUserId: undefined, remark: undefined,
    records: []
  }
  formRef.value?.resetFields()
}
</script>
