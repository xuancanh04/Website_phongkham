// T09.01+: Dữ liệu bản đồ 2D 2 tầng Bệnh viện Quân y 7A & Thuật toán tìm đường A*

export const HOSPITAL_FLOORS = [
  { id: 1, label: 'Tầng 1 — Tiếp đón, Cấp cứu & Cận lâm sàng' },
  { id: 2, label: 'Tầng 2 — Khu Khám Chuyên khoa' }
];

export const MAP_NODES = [
  // Tầng 1
  { id: 'f1-gate', floor: 1, name: 'Sảnh Chính (Cổng 466 Nguyễn Trãi)', short: 'Sảnh Chính', x: 80, y: 260, type: 'entrance' },
  { id: 'f1-reception', floor: 1, name: 'Quầy Tiếp đón & Check-in QR', short: 'Tiếp đón QR', x: 240, y: 260, type: 'service' },
  { id: 'f1-emergency', floor: 1, name: 'Khoa Hồi sức Cấp cứu 24/7', short: 'Cấp cứu 24/7', x: 80, y: 110, type: 'emergency' },
  { id: 'f1-lab', floor: 1, name: 'Khu Xét nghiệm & Lấy máu', short: 'Xét nghiệm', x: 240, y: 110, type: 'clinical' },
  { id: 'f1-imaging', floor: 1, name: 'Chẩn đoán Hình ảnh (MRI / CT / X-Quang)', short: 'MRI / CT', x: 430, y: 110, type: 'clinical' },
  { id: 'f1-billing', floor: 1, name: 'Quầy Thanh toán BHYT', short: 'Thanh toán BHYT', x: 430, y: 260, type: 'service' },
  { id: 'f1-pharmacy', floor: 1, name: 'Nhà thuốc Bệnh viện', short: 'Nhà thuốc', x: 600, y: 260, type: 'service' },
  { id: 'f1-elevator', floor: 1, name: 'Thang máy / Cầu thang (Tầng 1)', short: 'Thang máy T1', x: 600, y: 110, type: 'stairs' },

  // Tầng 2
  { id: 'f2-elevator', floor: 2, name: 'Thang máy / Cầu thang (Tầng 2)', short: 'Thang máy T2', x: 600, y: 110, type: 'stairs' },
  { id: 'f2-cardio', floor: 2, name: 'Khoa Nội Tim mạch (A1)', short: 'Nội Tim mạch', x: 430, y: 110, type: 'specialty' },
  { id: 'f2-ortho', floor: 2, name: 'Khoa Chấn thương Chỉnh hình (B1)', short: 'Chấn thương B1', x: 240, y: 110, type: 'specialty' },
  { id: 'f2-surgery', floor: 2, name: 'Khoa Ngoại Tổng hợp (B2)', short: 'Ngoại Tổng hợp', x: 80, y: 110, type: 'specialty' },
  { id: 'f2-gi', floor: 2, name: 'Khoa Nội Tiêu hóa – Gan mật', short: 'Nội Tiêu hóa', x: 80, y: 260, type: 'specialty' },
  { id: 'f2-ent', floor: 2, name: 'Khoa Tai Mũi Họng', short: 'Tai Mũi Họng', x: 240, y: 260, type: 'specialty' },
  { id: 'f2-eye', floor: 2, name: 'Khoa Mắt', short: 'Khoa Mắt', x: 430, y: 260, type: 'specialty' },
  { id: 'f2-obgyn', floor: 2, name: 'Khoa Sản – Nhi', short: 'Sản – Nhi', x: 600, y: 260, type: 'specialty' }
];

// Các cạnh kết nối (hai chiều), khoảng cách tính theo mét ước lượng
export const MAP_EDGES = [
  // Tầng 1
  ['f1-gate', 'f1-reception', 18],
  ['f1-gate', 'f1-emergency', 20],
  ['f1-reception', 'f1-lab', 18],
  ['f1-reception', 'f1-billing', 22],
  ['f1-emergency', 'f1-lab', 18],
  ['f1-lab', 'f1-imaging', 22],
  ['f1-imaging', 'f1-billing', 18],
  ['f1-imaging', 'f1-elevator', 20],
  ['f1-billing', 'f1-pharmacy', 20],
  ['f1-pharmacy', 'f1-elevator', 18],

  // Kết nối liên tầng qua Thang máy
  ['f1-elevator', 'f2-elevator', 15],

  // Tầng 2
  ['f2-elevator', 'f2-cardio', 20],
  ['f2-elevator', 'f2-obgyn', 18],
  ['f2-cardio', 'f2-ortho', 22],
  ['f2-cardio', 'f2-eye', 18],
  ['f2-ortho', 'f2-surgery', 18],
  ['f2-ortho', 'f2-ent', 18],
  ['f2-surgery', 'f2-gi', 18],
  ['f2-gi', 'f2-ent', 18],
  ['f2-ent', 'f2-eye', 22],
  ['f2-eye', 'f2-obgyn', 20]
];

function heuristic(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const floorPenalty = Math.abs(a.floor - b.floor) * 150;
  return (Math.sqrt(dx * dx + dy * dy) + floorPenalty) * 0.1;
}

/**
 * Thuật toán A* tìm đường đi ngắn nhất giữa 2 điểm trong bệnh viện (hỗ trợ liên tầng)
 */
export function findShortestPathAStar(startId, goalId) {
  const nodeMap = new Map(MAP_NODES.map((n) => [n.id, n]));
  const startNode = nodeMap.get(startId);
  const goalNode = nodeMap.get(goalId);
  if (!startNode || !goalNode) return null;

  const adj = new Map();
  for (const n of MAP_NODES) adj.set(n.id, []);
  for (const [u, v, w] of MAP_EDGES) {
    adj.get(u)?.push({ to: v, weight: w });
    adj.get(v)?.push({ to: u, weight: w });
  }

  const openSet = new Set([startId]);
  const cameFrom = new Map();
  const gScore = new Map([[startId, 0]]);
  const fScore = new Map([[startId, heuristic(startNode, goalNode)]]);

  while (openSet.size > 0) {
    let currentId = null;
    let lowestF = Infinity;
    for (const id of openSet) {
      const f = fScore.get(id) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        currentId = id;
      }
    }

    if (currentId === goalId) {
      const pathIds = [currentId];
      while (cameFrom.has(currentId)) {
        currentId = cameFrom.get(currentId);
        pathIds.unshift(currentId);
      }
      const pathNodes = pathIds.map((id) => nodeMap.get(id));
      const totalDistanceMeters = Math.round(gScore.get(goalId) || 0);
      const estimatedMinutes = Math.max(1, Math.ceil(totalDistanceMeters / 45));

      const steps = [];
      for (let i = 0; i < pathNodes.length - 1; i++) {
        const curr = pathNodes[i];
        const next = pathNodes[i + 1];
        if (curr.floor !== next.floor) {
          steps.push(`Di chuyển bằng Thang máy / Cầu thang từ Tầng ${curr.floor} lên/xuống Tầng ${next.floor}.`);
        } else {
          steps.push(`Từ ${curr.short} đi thẳng theo hành lang tới ${next.name}.`);
        }
      }

      return {
        pathNodes,
        totalDistanceMeters,
        estimatedMinutes,
        steps
      };
    }

    openSet.delete(currentId);
    for (const edge of adj.get(currentId) || []) {
      const tentativeG = (gScore.get(currentId) ?? Infinity) + edge.weight;
      if (tentativeG < (gScore.get(edge.to) ?? Infinity)) {
        cameFrom.set(edge.to, currentId);
        gScore.set(edge.to, tentativeG);
        fScore.set(edge.to, tentativeG + heuristic(nodeMap.get(edge.to), goalNode));
        openSet.add(edge.to);
      }
    }
  }

  return null;
}
