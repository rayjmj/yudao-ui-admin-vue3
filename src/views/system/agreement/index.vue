<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item :label="t('agreement.title')" prop="title">
        <el-input
          v-model="queryParams.title"
          :placeholder="t('agreement.titlePlaceholder')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('agreement.type')" prop="type">
        <el-select
          v-model="queryParams.type"
          :placeholder="t('agreement.typePlaceholder')"
          clearable
          class="!w-240px"
        >
          <el-option :label="t('agreement.typeSoftware')" value="software_agreement" />
          <el-option :label="t('agreement.typePrivacy')" value="privacy_policy" />
          <el-option :label="t('agreement.typeContacts')" value="privacy_contacts" />
          <el-option :label="t('agreement.typeInfo')" value="privacy_info" />
          <el-option :label="t('agreement.typeCollection')" value="privacy_collection" />
          <el-option :label="t('agreement.typeThirdParty')" value="privacy_third_party" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['system:agreement:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('action.add') }}
        </el-button>
        <el-button
          type="danger"
          plain
          :disabled="checkedIds.length === 0"
          @click="handleDeleteBatch"
          v-hasPermi="['system:agreement:delete']"
        >
          <Icon icon="ep:delete" class="mr-5px" /> {{ t('common.batchDelete') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" @selection-change="handleRowCheckboxChange">
      <el-table-column type="selection" width="55" />
      <el-table-column :label="t('agreement.id')" align="center" prop="id" width="80" />
      <el-table-column :label="t('agreement.type')" align="center" prop="type" width="180">
        <template #default="scope">
          {{ getTypeLabel(scope.row.type) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('agreement.title')" align="center" prop="title" />
      <el-table-column :label="t('agreement.version')" align="center" prop="version" width="100" />
      <el-table-column
        :label="t('common.createTime')"
        align="center"
        prop="createTime"
        width="180"
        :formatter="dateFormatter"
      />
      <el-table-column :label="t('common.operate')" align="center" width="180">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['system:agreement:update']"
          >
            {{ t('agreement.edit') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['system:agreement:delete']"
          >
            {{ t('agreement.delete') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <AgreementForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import * as AgreementApi from '@/api/system/agreement'
import AgreementForm from './AgreementForm.vue'

defineOptions({ name: 'SystemAgreement' })

const message = useMessage()
const { t } = useI18n()

const TYPE_KEYS: Record<string, string> = {
  software_agreement: 'agreement.typeSoftware',
  privacy_policy: 'agreement.typePrivacy',
  privacy_contacts: 'agreement.typeContacts',
  privacy_info: 'agreement.typeInfo',
  privacy_collection: 'agreement.typeCollection',
  privacy_third_party: 'agreement.typeThirdParty'
}
const getTypeLabel = (type: string) => t(TYPE_KEYS[type] || type)

const loading = ref(true)
const total = ref(0)
const list = ref([])
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  title: '',
  type: undefined
})
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await AgreementApi.getAgreementPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await AgreementApi.deleteAgreement(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const checkedIds = ref<number[]>([])
const handleRowCheckboxChange = (rows: AgreementApi.AgreementVO[]) => {
  checkedIds.value = rows.map((row) => row.id!)
}

const handleDeleteBatch = async () => {
  try {
    await message.delConfirm()
    await AgreementApi.deleteAgreementList(checkedIds.value)
    checkedIds.value = []
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => {
  getList()
})
</script>
