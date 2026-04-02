<!-- ERP 仓库库位表单 -->
<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="所属仓库" prop="warehouseId">
        <el-select
          v-model="formData.warehouseId"
          placeholder="请选择仓库"
          filterable
          class="!w-1/1"
        >
          <el-option
            v-for="warehouse in warehouseList"
            :key="warehouse.id"
            :label="warehouse.name"
            :value="warehouse.id"
          />
        </el-select>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="库位编码" prop="locationCode">
            <el-input v-model="formData.locationCode" placeholder="请输入库位编码" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="库位名称" prop="locationName">
            <el-input v-model="formData.locationName" placeholder="请输入库位名称" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="库区编码" prop="areaCode">
            <el-input v-model="formData.areaCode" placeholder="如 A" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="货架编码" prop="shelfCode">
            <el-input v-model="formData.shelfCode" placeholder="如 01" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="层数" prop="level">
            <el-input-number
              v-model="formData.level"
              placeholder="层"
              :min="1"
              :precision="0"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="温控类型" prop="temperature">
        <el-radio-group v-model="formData.temperature">
          <el-radio :value="1">常温</el-radio>
          <el-radio :value="2">阴凉</el-radio>
          <el-radio :value="3">冷藏</el-radio>
          <el-radio :value="4">冷冻</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="最大容量" prop="capacity">
            <el-input-number
              v-model="formData.capacity"
              placeholder="请输入最大容量"
              :min="0"
              :precision="2"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="0">启用</el-radio>
              <el-radio :value="1">停用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="remark">
        <el-input type="textarea" v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { WarehouseLocationApi, WarehouseLocationVO } from '@/api/erp/stock/location'
import { WarehouseApi } from '@/api/erp/stock/warehouse'

/** ERP 仓库库位表单 */
defineOptions({ name: 'WarehouseLocationForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined,
  warehouseId: undefined,
  locationCode: undefined,
  locationName: undefined,
  areaCode: undefined,
  shelfCode: undefined,
  level: undefined,
  temperature: 1,
  capacity: undefined,
  status: 0,
  remark: undefined
})
const formRules = reactive({
  warehouseId: [{ required: true, message: '所属仓库不能为空', trigger: 'change' }],
  locationCode: [{ required: true, message: '库位编码不能为空', trigger: 'blur' }],
  locationName: [{ required: true, message: '库位名称不能为空', trigger: 'blur' }],
  temperature: [{ required: true, message: '温控类型不能为空', trigger: 'change' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }]
})
const formRef = ref()
const warehouseList = ref<any[]>([])

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 加载仓库列表
  warehouseList.value = await WarehouseApi.getWarehouseSimpleList()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await WarehouseLocationApi.getWarehouseLocation(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

/** 提交表单 */
const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as WarehouseLocationVO
    if (formType.value === 'create') {
      await WarehouseLocationApi.createWarehouseLocation(data)
      message.success(t('common.createSuccess'))
    } else {
      await WarehouseLocationApi.updateWarehouseLocation(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    warehouseId: undefined,
    locationCode: undefined,
    locationName: undefined,
    areaCode: undefined,
    shelfCode: undefined,
    level: undefined,
    temperature: 1,
    capacity: undefined,
    status: 0,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
