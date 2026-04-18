import request from '@/config/axios'

/** 血缘节点 */
export interface LineageNode {
  /** 节点编号 */
  id: string
  /** 节点名称 */
  name: string
  /** 节点类型 */
  type: string
  /** 扩展属性 */
  properties?: any
}

/** 血缘边 */
export interface LineageEdge {
  /** 源节点编号 */
  source: string
  /** 目标节点编号 */
  target: string
  /** 关系类型 */
  relation?: string
}

/** 血缘响应 VO */
export interface LineageRespVO {
  /** 节点列表 */
  nodes: LineageNode[]
  /** 边列表 */
  edges: LineageEdge[]
}

/** 数据血缘 API */
export const LineageApi = {
  /** 追溯数据血缘 */
  traceLineage: (resourceType: string, resourceId: number, direction?: string) => {
    return request.get({
      url: '/databi/lineage/trace',
      params: { resourceType, resourceId, direction: direction || 'both' }
    })
  }
}
