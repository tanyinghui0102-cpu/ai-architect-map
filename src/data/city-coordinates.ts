export interface CityCoord {
  lat: number;
  lng: number;
  label: string;
}

export const CITY_COORDINATES: Record<string, CityCoord> = {
  义乌: { lat: 29.306, lng: 120.075, label: "义乌" },
  金华: { lat: 29.079, lng: 119.647, label: "金华" },
  杭州: { lat: 30.274, lng: 120.155, label: "杭州" },
  宁波: { lat: 29.868, lng: 121.544, label: "宁波" },
  温州: { lat: 28.0, lng: 120.699, label: "温州" },
  上海: { lat: 31.23, lng: 121.474, label: "上海" },
  北京: { lat: 39.904, lng: 116.407, label: "北京" },
  深圳: { lat: 22.543, lng: 114.058, label: "深圳" },
  广州: { lat: 23.129, lng: 113.264, label: "广州" },
  成都: { lat: 30.572, lng: 104.066, label: "成都" },
  重庆: { lat: 29.563, lng: 106.551, label: "重庆" },
  武汉: { lat: 30.593, lng: 114.305, label: "武汉" },
  西安: { lat: 34.341, lng: 108.94, label: "西安" },
  南京: { lat: 32.061, lng: 118.796, label: "南京" },
  苏州: { lat: 31.299, lng: 120.585, label: "苏州" },
  合肥: { lat: 31.82, lng: 117.227, label: "合肥" },
  厦门: { lat: 24.479, lng: 118.089, label: "厦门" },
  福州: { lat: 26.074, lng: 119.296, label: "福州" },
  青岛: { lat: 36.067, lng: 120.382, label: "青岛" },
  天津: { lat: 39.343, lng: 117.361, label: "天津" },
  长沙: { lat: 28.228, lng: 112.939, label: "长沙" },
  郑州: { lat: 34.746, lng: 113.625, label: "郑州" },
  东莞: { lat: 23.02, lng: 113.751, label: "东莞" },
  佛山: { lat: 23.021, lng: 113.122, label: "佛山" },
  嘉兴: { lat: 30.746, lng: 120.755, label: "嘉兴" },
  绍兴: { lat: 30.03, lng: 120.582, label: "绍兴" },
  台州: { lat: 28.656, lng: 121.42, label: "台州" },
  丽水: { lat: 28.467, lng: 119.923, label: "丽水" },
  衢州: { lat: 28.935, lng: 118.874, label: "衢州" },
  香港: { lat: 22.319, lng: 114.169, label: "香港" },
  台北: { lat: 25.033, lng: 121.565, label: "台北" },
};

export function lookupCityCoordinates(query: string): CityCoord | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  if (CITY_COORDINATES[trimmed]) return CITY_COORDINATES[trimmed];

  for (const [key, coord] of Object.entries(CITY_COORDINATES)) {
    if (key.includes(trimmed) || trimmed.includes(key) || coord.label.includes(trimmed)) {
      return coord;
    }
  }

  return null;
}
