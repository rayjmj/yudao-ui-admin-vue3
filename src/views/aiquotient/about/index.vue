<template>
  <ContentWrap>
    <div class="about-container">
      <div class="text-center mb-32px">
        <div class="text-28px font-bold mb-8px">AiQuotient 智能问数</div>
        <div class="text-16px text-gray-500">NL2SQL 智能分析平台</div>
      </div>

      <el-descriptions title="平台信息" :column="2" border class="mb-24px">
        <el-descriptions-item label="产品名称">AiQuotient 智能问数</el-descriptions-item>
        <el-descriptions-item label="核心技术">NL2SQL (自然语言转SQL)</el-descriptions-item>
        <el-descriptions-item label="基础框架">yudao-cloud 微服务架构</el-descriptions-item>
        <el-descriptions-item label="技术架构">Spring Boot + Vue3 + Element Plus</el-descriptions-item>
      </el-descriptions>

      <el-descriptions title="功能模块" :column="1" border class="mb-24px">
        <el-descriptions-item label="智能问答">
          支持自然语言提问，自动生成 SQL 并执行查询，返回数据结果、图表可视化和智能分析
        </el-descriptions-item>
        <el-descriptions-item label="数据源管理">
          支持多数据源接入（MySQL、PostgreSQL 等），表结构自动同步与管理
        </el-descriptions-item>
        <el-descriptions-item label="训练优化">
          通过业务术语、训练样例和自定义提示词持续优化 SQL 生成质量
        </el-descriptions-item>
        <el-descriptions-item label="数据权限">
          支持行级/列级数据权限控制，确保数据安全访问
        </el-descriptions-item>
        <el-descriptions-item label="仪表板">
          可视化仪表板设计器，支持拖拽布局和多种图表组件
        </el-descriptions-item>
        <el-descriptions-item label="嵌入式助手">
          提供可嵌入第三方系统的问答助手组件，支持域名白名单和外观定制
        </el-descriptions-item>
        <el-descriptions-item label="虚拟视图">
          支持创建虚拟视图简化复杂查询，提升分析效率
        </el-descriptions-item>
        <el-descriptions-item label="审计日志">
          完整记录 NL2SQL 流水线各环节日志，便于排查和性能分析
        </el-descriptions-item>
      </el-descriptions>

      <el-descriptions title="NL2SQL 流水线" :column="1" border>
        <el-descriptions-item label="处理流程">
          <div class="pipeline-flow">
            <el-tag v-for="step in pipelineSteps" :key="step.code" :type="step.type" class="mr-8px mb-8px">
              {{ step.code }}. {{ step.name }}
            </el-tag>
          </div>
        </el-descriptions-item>
      </el-descriptions>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
defineOptions({ name: 'AqAbout' })

const pipelineSteps = [
  { code: 1, name: '检索业务术语', type: 'info' },
  { code: 2, name: '检索训练样例', type: 'info' },
  { code: 3, name: '选择相关表', type: 'info' },
  { code: 4, name: '构建 M-Schema', type: 'info' },
  { code: 5, name: '组装 Prompt', type: 'info' },
  { code: 6, name: '生成 SQL', type: '' },
  { code: 7, name: '解析 SQL', type: 'warning' },
  { code: 8, name: '安全检查', type: 'warning' },
  { code: 9, name: '注入权限', type: 'warning' },
  { code: 10, name: '执行 SQL', type: 'success' },
  { code: 11, name: '生成图表配置', type: 'info' },
  { code: 12, name: '生成数据分析', type: 'info' },
  { code: 13, name: '生成数据预测', type: 'info' },
  { code: 14, name: '生成推荐问题', type: 'info' }
] as const
</script>

<style scoped>
.about-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 24px 20px;
}

.pipeline-flow {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
</style>
