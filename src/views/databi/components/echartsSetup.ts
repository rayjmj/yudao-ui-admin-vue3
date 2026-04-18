/**
 * 统一注册 databi 模块所需的 ECharts 扩展插件与地图资源。
 * 在 databi 相关页面的入口 (chart design / dashboard viewer / widget) import 一次即可。
 */
import * as echarts from 'echarts'
import 'echarts-wordcloud'
import 'echarts-liquidfill'

let _chinaRegistered = false
const _provinces = new Set<string>()

/** 加载中国地图（DataV GeoJSON 公共 CDN，可替换为本地静态资源） */
export const ensureChinaMap = async (): Promise<boolean> => {
  if (_chinaRegistered) return true
  try {
    const res = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
    if (!res.ok) return false
    const geoJson = await res.json()
    echarts.registerMap('china', geoJson)
    _chinaRegistered = true
    return true
  } catch {
    return false
  }
}

/** 加载省份地图 (行政区划代码，如 110000=北京 440000=广东) */
export const ensureProvinceMap = async (code: string | number): Promise<boolean> => {
  const key = String(code)
  if (_provinces.has(key)) return true
  try {
    const res = await fetch(`https://geo.datav.aliyun.com/areas_v3/bound/${key}_full.json`)
    if (!res.ok) return false
    const geoJson = await res.json()
    echarts.registerMap(`province_${key}`, geoJson)
    _provinces.add(key)
    return true
  } catch {
    return false
  }
}

/** 根据 chartType 预先加载相应资源 */
export const ensureMapForType = async (
  chartType: string,
  provinceCode?: string | number
): Promise<boolean> => {
  if (chartType === 'china_map' || chartType === 'flow_map') return ensureChinaMap()
  if (chartType === 'province_map') return ensureProvinceMap(provinceCode || '110000')
  return true
}
