<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('pageLabels.p98b7a91101')" prop="certificateName">
        <el-input v-model="queryParams.certificateName" :placeholder="t('pageLabels.p601816e170')" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.pf78d037abc')" :value="0" />
          <el-option :label="t('pageLabels.p810ab25a9c')" :value="1" />
          <el-option :label="t('pageLabels.p1354374f76')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('pageLabels.p3d81345303') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-certificate:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('pageLabels.p2cd9e6ce81') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column :label="t('pageLabels.p98b7a91101')" align="center" prop="name" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.p829ee16e2f')" align="center" prop="certNo" width="150" />
      <el-table-column :label="t('pageLabels.p7e8c7b3495')" align="center" prop="certType" width="120">
        <template #default="{ row }">
          {{ ['','营业执照','经营许可','GSP','注册证','其他'][row.certType] || '' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pfd0604e6d1')" align="center" prop="issueDate" width="120" />
      <el-table-column :label="t('pageLabels.pe3e6269d95')" align="center" prop="expiryDate" width="120" />
      <el-table-column :label="t('pageLabels.p59dd609579')" align="center" prop="issueAuthority" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" prop="status" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">正常</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">即将到期</el-tag>
          <el-tag v-else type="danger">已过期</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:oa-certificate:update']">{{ t('pageLabels.pa7f814c0a4') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:oa-certificate:delete']">{{ t('pageLabels.p3755f56f2f') }}</el-button>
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

const getList = async () => { loading.value = true; try { const data = await CertificateApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.certificateName = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await CertificateApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
