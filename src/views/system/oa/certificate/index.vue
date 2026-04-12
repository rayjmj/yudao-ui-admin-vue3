<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('systemOa.certificate.name')" prop="certificateName">
        <el-input v-model="queryParams.certificateName" :placeholder="t('systemOa.certificate.placeholderName')" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in certStatusFilterOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('systemOa.common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('systemOa.common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-certificate:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('systemOa.common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column align="center" prop="id" min-width="80">
        <template #header>
          <span class="whitespace-nowrap">ID</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.certificate.name')" align="center" prop="name" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.certificate.certNo')" align="center" prop="certNo" width="150" />
      <el-table-column :label="t('systemOa.certificate.certType')" align="center" prop="certType" width="120">
        <template #default="{ row }">
          {{ certTypeText(row.certType) }}
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.certificate.issueDate')" align="center" prop="issueDate" width="120" />
      <el-table-column :label="t('systemOa.certificate.expiryDate')" align="center" prop="expiryDate" width="120" />
      <el-table-column :label="t('systemOa.certificate.issueAuthority')" align="center" prop="issueAuthority" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.common.status')" align="center" prop="status" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">{{ t('systemOa.common.certNormal') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">{{ t('systemOa.common.certExpiring') }}</el-tag>
          <el-tag v-else type="danger">{{ t('systemOa.common.certExpired') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.common.action')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:oa-certificate:update']">{{ t('systemOa.common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:oa-certificate:delete']">{{ t('systemOa.common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <CertificateForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { CertificateApi, CertificateVO } from '@/api/system/oa/asset'
import CertificateForm from './CertificateForm.vue'

defineOptions({ name: 'SystemOaCertificate' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<CertificateVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, certificateName: undefined, status: undefined })

const certTypeKeys = ['', 'businessLicense', 'license', 'gsp', 'registration', 'other'] as const
const certTypeText = (type: number) => {
  const key = certTypeKeys[type]
  return key ? t(`systemOa.certificate.types.${key}`) : ''
}

const certStatusFilterOptions = computed(() => [
  { value: 0, label: t('systemOa.common.certNormal') },
  { value: 1, label: t('systemOa.common.certExpiring') },
  { value: 2, label: t('systemOa.common.certExpired') }
])

const getList = async () => { loading.value = true; try { const data = await CertificateApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.certificateName = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await CertificateApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
