<template>
  <el-table ref="dragTable" :data="formData" :max-height="tableHeight" row-key="columnId">
    <el-table-column
      :show-overflow-tooltip="true"
      :label="t('pageLabels.p24d998a8f1')"
      min-width="10%"
      prop="columnName"
    />
    <el-table-column :label="t('pageLabels.p805453dea3')" min-width="10%">
      <template #default="scope">
        <el-input v-model="scope.row.columnComment" />
      </template>
    </el-table-column>
    <el-table-column
      :show-overflow-tooltip="true"
      :label="t('pageLabels.p0a14f4b96b')"
      min-width="10%"
      prop="dataType"
    />
    <el-table-column :label="t('pageLabels.pa3999ca80e')" min-width="11%">
      <template #default="scope">
        <el-select v-model="scope.row.javaType">
          <el-option label="Long" value="Long" />
          <el-option label="String" value="String" />
          <el-option label="Integer" value="Integer" />
          <el-option label="Double" value="Double" />
          <el-option label="BigDecimal" value="BigDecimal" />
          <el-option label="LocalDateTime" value="LocalDateTime" />
          <el-option label="Boolean" value="Boolean" />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.p67eaf9b5d8')" min-width="10%">
      <template #default="scope">
        <el-input v-model="scope.row.javaField" />
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.p022bf3283d')" min-width="4%">
      <template #default="scope">
        <el-checkbox v-model="scope.row.createOperation" false-value="false" true-value="true" />
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.pa7f814c0a4')" min-width="4%">
      <template #default="scope">
        <el-checkbox v-model="scope.row.updateOperation" false-value="false" true-value="true" />
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.pd46f82fdf0')" min-width="4%">
      <template #default="scope">
        <el-checkbox
          v-model="scope.row.listOperationResult"
          false-value="false"
          true-value="true"
        />
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.p711363c424')" min-width="4%">
      <template #default="scope">
        <el-checkbox v-model="scope.row.listOperation" false-value="false" true-value="true" />
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.p67037cb96e')" min-width="10%">
      <template #default="scope">
        <el-select v-model="scope.row.listOperationCondition">
          <el-option label="=" value="=" />
          <el-option label="!=" value="!=" />
          <el-option label=">" value=">" />
          <el-option label=">=" value=">=" />
          <el-option label="<" value="<>" />
          <el-option label="<=" value="<=" />
          <el-option label="LIKE" value="LIKE" />
          <el-option label="BETWEEN" value="BETWEEN" />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.pf073dc8883')" min-width="5%">
      <template #default="scope">
        <el-checkbox v-model="scope.row.nullable" false-value="false" true-value="true" />
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.pf8ef8f9c91')" min-width="12%">
      <template #default="scope">
        <el-select v-model="scope.row.htmlType">
          <el-option :label="t('pageLabels.p065c6a14e2')" value="input" />
          <el-option :label="t('pageLabels.pc10788f8bb')" value="textarea" />
          <el-option :label="t('pageLabels.p2c2c1ef2a4')" value="select" />
          <el-option :label="t('pageLabels.p95f15ec4cb')" value="radio" />
          <el-option :label="t('pageLabels.p8fd2b13003')" value="checkbox" />
          <el-option :label="t('pageLabels.pc563d7ece3')" value="datetime" />
          <el-option :label="t('pageLabels.p225787f939')" value="imageUpload" />
          <el-option :label="t('pageLabels.p39c04b3d90')" value="fileUpload" />
          <el-option :label="t('pageLabels.p34bebad0a0')" value="editor" />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.p6dde52f3e2')" min-width="12%">
      <template #default="scope">
        <el-select v-model="scope.row.dictType" :value-on-clear="''" clearable filterable :placeholder="t('pageLabels.p382f4b5559')">
          <template #header>
            <div class="flex justify-end">
              <el-popover
                class="box-item"
                content="加载最新字典"
                placement="top-start"
              >
                <template #reference>
                  <el-button :icon="Refresh" size="small" circle @click="getDictOptions" class=""/>
                </template>
              </el-popover>
            </div>
          </template>
          <el-option
            v-for="dict in dictOptions"
            :key="dict.id"
            :label="dict.name"
            :value="dict.type"
          />
        </el-select>
      </template>
    </el-table-column>
    <el-table-column :label="t('pageLabels.p30fd4ed55b')" min-width="10%">
      <template #default="scope">
        <el-input v-model="scope.row.example" />
      </template>
    </el-table-column>
  </el-table>
</template>
<script lang="ts" setup>
import { PropType } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import * as CodegenApi from '@/api/infra/codegen'
import * as DictDataApi from '@/api/system/dict/dict.type'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'InfraCodegenColumInfoForm' })

const props = defineProps({
  columns: {
    type: Array as unknown as PropType<CodegenApi.CodegenColumnVO[]>,
    default: () => null
  }
})

const formData = ref<CodegenApi.CodegenColumnVO[]>([])
const tableHeight = document.documentElement.scrollHeight - 350 + 'px'

/** 查询字典下拉列表 */
const dictOptions = ref<DictDataApi.DictTypeVO[]>()
const getDictOptions = async () => {
  dictOptions.value = await DictDataApi.getSimpleDictTypeList()
}

watch(
  () => props.columns,
  (columns) => {
    if (!columns) return
    formData.value = columns
  },
  {
    deep: true,
    immediate: true
  }
)

onMounted(async () => {
  await getDictOptions()
})
</script>
