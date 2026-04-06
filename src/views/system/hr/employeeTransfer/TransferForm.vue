<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="650px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading"
             :disabled="formType === 'detail'">
      <el-form-item :label="t('hr.salary.employeeSalary.employee')" prop="employeeId">
        <GenericRemoteIdSelect
          v-model="formData.employeeId"
          :placeholder="t('hr.transfer.employeeArchiveSearchPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="HrEmployeeApi.getPage"
          :load-one="HrEmployeeApi.get"
          :label-formatter="(e) => `${e.name}（${e.employeeNo}）`"
        />
      </el-form-item>
      <el-form-item :label="t('hr.transfer.transferType')" prop="transferType">
        <el-select v-model="formData.transferType" :placeholder="t('hr.transfer.transferTypePlaceholder')">
          <el-option :label="t('hr.transfer.typeTransfer')" :value="1" />
          <el-option :label="t('hr.transfer.typeSalaryAdjust')" :value="2" />
          <el-option :label="t('hr.transfer.typePromotion')" :value="3" />
          <el-option :label="t('hr.transfer.typeDemotion')" :value="4" />
          <el-option :label="t('hr.transfer.typeRegularize')" :value="5" />
          <el-option :label="t('hr.transfer.typeResign')" :value="6" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.transfer.effectiveDate')" prop="effectiveDate">
        <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('hr.transfer.effectiveDatePlaceholder')" />
      </el-form-item>
      <!-- 调岗相关 -->
      <template v-if="formData.transferType === 1">
        <el-form-item :label="t('hr.transfer.oldDeptId')">
          <el-tree-select v-model="formData.oldDeptId" :data="deptTree" :props="defaultProps" check-strictly clearable filterable node-key="id" :placeholder="t('hr.transfer.oldDeptId')" class="!w-full" />
        </el-form-item>
        <el-form-item :label="t('hr.transfer.newDeptId')">
          <el-tree-select v-model="formData.newDeptId" :data="deptTree" :props="defaultProps" check-strictly clearable filterable node-key="id" :placeholder="t('hr.transfer.newDeptId')" class="!w-full" />
        </el-form-item>
        <el-form-item :label="t('hr.transfer.oldPost')">
          <el-select v-model="formData.oldPostId" clearable filterable :placeholder="t('hr.transfer.oldPost')" class="!w-full">
            <el-option v-for="p in postList" :key="p.id" :label="p.name" :value="p.id!" />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('hr.transfer.newPost')">
          <el-select v-model="formData.newPostId" clearable filterable :placeholder="t('hr.transfer.newPost')" class="!w-full">
            <el-option v-for="p in postList" :key="p.id" :label="p.name" :value="p.id!" />
          </el-select>
        </el-form-item>
      </template>
      <!-- 调薪相关 -->
      <template v-if="formData.transferType === 2">
        <el-form-item :label="t('hr.transfer.oldSalary')"><el-input-number v-model="formData.oldSalary" :precision="2" :min="0" controls-position="right" /></el-form-item>
        <el-form-item :label="t('hr.transfer.newSalary')"><el-input-number v-model="formData.newSalary" :precision="2" :min="0" controls-position="right" /></el-form-item>
      </template>
      <!-- 晋升/降级 -->
      <template v-if="formData.transferType === 3 || formData.transferType === 4">
        <el-form-item :label="t('hr.transfer.oldJobLevel')"><el-input-number v-model="formData.oldJobLevel" :min="0" controls-position="right" /></el-form-item>
        <el-form-item :label="t('hr.transfer.newJobLevel')"><el-input-number v-model="formData.newJobLevel" :min="0" controls-position="right" /></el-form-item>
      </template>
      <el-form-item :label="t('hr.transfer.reason')" prop="reason">
        <el-input v-model="formData.reason" type="textarea" :placeholder="t('hr.transfer.reasonPlaceholder')" :rows="3" />
      </el-form-item>
      <el-form-item :label="t('hr.transfer.attachment')" prop="attachmentUrls">
        <el-input v-model="formData.attachmentUrls" :placeholder="t('hr.transfer.attachmentPlaceholder')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading" v-if="formType !== 'detail'">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { EmployeeTransferApi } from '@/api/system/hr/employeeTransfer'
import type { EmployeeTransferVO } from '@/api/system/hr/employeeTransfer'
import { HrEmployeeApi } from '@/api/system/hr/employee'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { getSimplePostList } from '@/api/system/post'
import type { PostVO } from '@/api/system/post'
import { useDeptTree } from '@/hooks/web/useDeptTree'
import { defaultProps } from '@/utils/tree'

defineOptions({ name: 'TransferForm' })

const message = useMessage()
const { t } = useI18n()

const { deptTree, loadDeptTree } = useDeptTree()
const postList = ref<PostVO[]>([])

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<EmployeeTransferVO>>({})
const formRules = computed(() => ({
  employeeId: [{ required: true, message: t('hr.transfer.form.employeeRequired'), trigger: 'change' }],
  transferType: [{ required: true, message: t('hr.transfer.form.transferTypeRequired'), trigger: 'change' }],
  effectiveDate: [{ required: true, message: t('hr.transfer.form.effectiveDateRequired'), trigger: 'change' }],
  reason: [{ required: true, message: t('hr.transfer.form.reasonRequired'), trigger: 'blur' }]
}))
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  formType.value = type
  dialogTitle.value = type === 'create' ? t('hr.transfer.form.createTitle') : type === 'update' ? t('hr.transfer.form.editTitle') : t('hr.transfer.form.detailTitle')
  formData.value = {}
  formLoading.value = true
  try {
    await Promise.all([
      loadDeptTree(),
      (async () => {
        postList.value = await getSimplePostList()
      })()
    ])
    if (id) {
      formData.value = await EmployeeTransferApi.getTransfer(id)
    }
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as EmployeeTransferVO
    if (formType.value === 'create') {
      await EmployeeTransferApi.createTransfer(data)
      message.success(t('common.createSuccess'))
    } else {
      await EmployeeTransferApi.updateTransfer(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const emit = defineEmits(['success'])
</script>
