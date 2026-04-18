<template>
  <el-dropdown @command="handleExport" trigger="click">
    <el-button type="primary" link>
      <Icon icon="ep:download" class="mr-2px" /> 导出
    </el-button>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="png">导出 PNG</el-dropdown-item>
        <el-dropdown-item command="pdf">导出 PDF</el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { useMessage } from '@/hooks/web/useMessage'

const props = defineProps<{
  targetRef?: HTMLElement
}>()
const message = useMessage()

const handleExport = async (command: string) => {
  if (!props.targetRef) {
    message.warning('暂无可导出的内容')
    return
  }
  try {
    const html2canvas = (await import('html2canvas')).default
    const canvas = await html2canvas(props.targetRef, { useCORS: true, scale: 2 })
    if (command === 'png') {
      const link = document.createElement('a')
      link.download = `export_${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } else if (command === 'pdf') {
      const { jsPDF } = await import('jspdf')
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: canvas.width > canvas.height ? 'l' : 'p', unit: 'px', format: [canvas.width, canvas.height] })
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height)
      pdf.save(`export_${Date.now()}.pdf`)
    }
    message.success('导出成功')
  } catch (e) {
    message.error('导出失败')
  }
}
</script>
