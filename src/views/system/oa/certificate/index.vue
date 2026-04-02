<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item label="证照名称" prop="certificateName">
        <el-input v-model="queryParams.certificateName" placeholder="请输入" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-200px">
          <el-option label="正常" :value="0" />
          <el-option label="即将到期" :value="1" />
          <el-option label="已过期" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-certificate:create']">
          <Icon icon="ep:plus" class="mr-5px" />新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column label="证照名称" align="center" prop="name" show-overflow-tooltip />
      <el-table-column label="证照编号" align="center" prop="certNo" width="150" />
      <el-table-column label="证照类型" align="center" prop="certType" width="120">
        <template #default="{ row }">
          {{ ['','营业执照','经营许可','GSP','注册证','其他'][row.certType] || '' }}
        </template>
      </el-table-column>
      <el-table-column label="发证日期" align="center" prop="issueDate" width="120" />
      <el-table-column label="到期日期" align="center" prop="expiryDate" width="120" />
      <el-table-column label="发证机关" align="center" prop="issueAuthority" show-overflow-tooltip />
      <el-table-column label="状态" align="center" prop="status" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">正常</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">即将到期</el-tag>
          <el-tag v-else type="danger">已过期</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:oa-certificate:update']">编辑</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:oa-certificate:delete']">删除</el-button>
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
