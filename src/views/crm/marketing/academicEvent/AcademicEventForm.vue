<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="800px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.academicEvent.academicEvent.huoDongMingCheng')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('crm.ui.marketing.academicEvent.academicEvent.qingShuRuHuoDongMingCheng')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.academicEvent.academicEvent.huoDongLeiXing')" prop="eventType">
            <el-select v-model="formData.eventType" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.quanGuoNianHui')" :value="1" />
              <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.quYuShaLong')" :value="2" />
              <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.keShiHui')" :value="3" />
              <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.shouShuYanShi')" :value="4" />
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
      <el-form-item :label="t('crm.ui.marketing.academicEvent.academicEvent.diDian')" prop="location">
        <el-input v-model="formData.location" :placeholder="t('crm.ui.marketing.academicEvent.academicEvent.qingShuRuHuoDongDiDian')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.academicEvent.academicEvent.yuSuanJinE')" prop="budgetAmount">
            <el-input-number v-model="formData.budgetAmount" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.marketing.academicEvent.academicEvent.shiJiFeiYong')" prop="actualCost">
            <el-input-number v-model="formData.actualCost" :min="0" :precision="2" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('common.selectText')" class="!w-240px">
          <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.chouBeiZhong')" :value="0" />
          <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.jinXingZhong')" :value="1" />
          <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.yiJieShu')" :value="2" />
          <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.yiQuXiao')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
      </el-form-item>
      <!-- 参会人员 -->
      <el-divider content-position="left">参会人员</el-divider>
      <el-button type="primary" plain size="small" class="mb-10px" @click="addParticipant">
        <Icon icon="ep:plus" class="mr-5px" /> {{ t('crm.ui.marketing.academicEvent.academicEvent.tianJiaCanHuiRenYuan') }}
      </el-button>
      <el-table :data="formData.participants" border table-layout="auto">
        <el-table-column :label="t('crm.ui.marketing.academicEvent.academicEvent.yiShi')" min-width="260">
          <template #default="{ row }">
            <RemoteDoctorSelect v-model="row.doctorId" :placeholder="t('crm.ui.marketing.academicEvent.academicEvent.shuRuXingMingSouSuo')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('crm.ui.marketing.academicEvent.academicEvent.yaoQingZhuangTai')" min-width="140">
          <template #default="{ row }">
            <el-select v-model="row.inviteStatus" size="small">
              <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.yiYaoQing')" :value="0" />
              <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.yiQueRen')" :value="1" />
              <el-option :label="t('crm.ui.marketing.academicEvent.academicEvent.yiJuJue')" :value="2" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" min-width="120">
          <template #default="{ row }">
            <el-input v-model="row.remark" :placeholder="t('crm.ui.incentive.rebatePolicy.list.qingShuRu')" />
          </template>
        </el-table-column>
        <el-table-column :label="t('common.operate')" min-width="70" align="center">
          <template #default="{ $index }">
            <el-button link type="danger" @click="formData.participants.splice($index, 1)">{{ t('common.delete') }}</el-button>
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
import { AcademicEventApi, AcademicEventVO } from '@/api/crm/marketing/academicEvent'
import RemoteDoctorSelect from '@/components/RemoteSelect/RemoteDoctorSelect.vue'

defineOptions({ name: 'AcademicEventForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, eventType: undefined, status: 0,
  startTime: undefined, endTime: undefined, location: undefined,
  budgetAmount: undefined, actualCost: undefined, ownerUserId: undefined,
  remark: undefined, participants: [] as any[]
})
const formRules = reactive({
  name: [{ required: true, message: '活动名称不能为空', trigger: 'blur' }],
  eventType: [{ required: true, message: '活动类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const addParticipant = () => {
  formData.value.participants.push({ doctorId: undefined, inviteStatus: 0, remark: '' })
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AcademicEventApi.get(id)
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
    const data = formData.value as unknown as AcademicEventVO
    if (formType.value === 'create') {
      await AcademicEventApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await AcademicEventApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, name: undefined, eventType: undefined, status: 0,
    startTime: undefined, endTime: undefined, location: undefined,
    budgetAmount: undefined, actualCost: undefined, ownerUserId: undefined,
    remark: undefined, participants: []
  }
  formRef.value?.resetFields()
}
</script>
