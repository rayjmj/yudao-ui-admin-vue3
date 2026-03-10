/**
 * 天气接口 - Open-Meteo 免费 API，无需 Key
 * @see https://open-meteo.com/en/docs
 */

export interface CurrentWeatherVO {
  temperature: number
  weatherCode: number
  humidity?: number
  time?: string
}

const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1'

/**
 * 根据经纬度获取当前天气
 */
export const getCurrentWeather = async (
  latitude: number,
  longitude: number
): Promise<CurrentWeatherVO | null> => {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code,relative_humidity_2m'
  })
  const url = `${OPEN_METEO_BASE}/forecast?${params}`
  try {
    const res = await fetch(url)
    const data = await res.json()
    const cur = data?.current
    if (!cur) return null
    return {
      temperature: Number(cur.temperature_2m) ?? 0,
      weatherCode: Number(cur.weather_code) ?? 0,
      humidity: cur.relative_humidity_2m != null ? Number(cur.relative_humidity_2m) : undefined,
      time: cur.time
    }
  } catch {
    return null
  }
}

/** 默认城市（北京）经纬度，用于用户拒绝定位时 */
export const DEFAULT_LAT = 39.9042
export const DEFAULT_LON = 116.4074
