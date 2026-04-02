<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true">
      <el-form-item label="经销商" prop="dealerId">
        <el-input v-model="queryParams.dealerId" placeholder="请输入" clearable class="!w-200px" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" />新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="经销商" prop="dealerName" />
      <el-table-column label="返利金额" prop="rebateAmount" />
      <el-table-column label="返利比例" prop="rebateRate" />
      <el-table-column label="操作" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
</template>

<script setup lang="ts">
defineOptions({ name: 'CrmRebate' })
const loading = ref(false)
const total = ref(0)
const list = ref([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, dealerId: undefined })
const getList = async () => {}
const handleQuery = () => { getList() }
const openForm = (type: string, id?: number) => {}
onMounted(() => getList())
</script>
