import { useState, useMemo } from 'react';
import { Navigation, MapPin, Layers, Footprints } from 'lucide-react';
import {
  HOSPITAL_FLOORS,
  MAP_NODES,
  MAP_EDGES,
  findShortestPathAStar
} from '../data/hospitalMapData';

export default function HospitalMapAStar() {
  const [startId, setStartId] = useState('f1-gate');
  const [goalId, setGoalId] = useState('f2-ortho');
  const [activeFloor, setActiveFloor] = useState(1);

  const route = useMemo(() => findShortestPathAStar(startId, goalId), [startId, goalId]);

  const floorNodes = useMemo(
    () => MAP_NODES.filter((n) => n.floor === activeFloor),
    [activeFloor]
  );

  const floorEdges = useMemo(() => {
    const floorIds = new Set(floorNodes.map((n) => n.id));
    return MAP_EDGES.filter(([u, v]) => floorIds.has(u) && floorIds.has(v));
  }, [floorNodes]);

  const pathNodeIds = useMemo(
    () => new Set((route?.pathNodes || []).map((n) => n.id)),
    [route]
  );

  const floorPathPoints = useMemo(() => {
    if (!route?.pathNodes) return '';
    return route.pathNodes
      .filter((n) => n.floor === activeFloor)
      .map((n) => `${n.x},${n.y}`)
      .join(' ');
  }, [route, activeFloor]);

  const handleSelectGoal = (id) => {
    setGoalId(id);
    const target = MAP_NODES.find((n) => n.id === id);
    if (target) setActiveFloor(target.floor);
  };

  return (
    <section className="portal-section bg-surface" id="hospital-map">
      <div className="container">
        <div className="portal-section-head">
          <h2 className="portal-head-h2">Bản Đồ Nội Viện 2D &amp; Chỉ Đường Thông Minh (A*)</h2>
          <p className="portal-head-desc">
            Chọn điểm xuất phát và phòng khám/khu vực cần đến để xem lộ trình ngắn nhất giữa Tầng 1 và Tầng 2.
          </p>
        </div>

        <div className="map-astar-layout">
          {/* Left: Interactive 2D SVG Floorplan */}
          <div className="map-canvas-card">
            <div className="map-floor-tabs">
              {HOSPITAL_FLOORS.map((fl) => (
                <button
                  key={fl.id}
                  type="button"
                  className={`map-floor-tab ${activeFloor === fl.id ? 'active' : ''}`}
                  onClick={() => setActiveFloor(fl.id)}
                >
                  <Layers size={15} />
                  <span>{fl.label}</span>
                </button>
              ))}
            </div>

            <div className="map-svg-wrap">
              <svg viewBox="0 0 680 340" className="map-svg-board" role="img" aria-label={`Sơ đồ Tầng ${activeFloor}`}>
                {/* Background Corridor Grid */}
                <rect x="20" y="30" width="640" height="280" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
                <line x1="60" y1="185" x2="620" y2="185" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />

                {/* All Floor Corridors */}
                {floorEdges.map(([u, v]) => {
                  const n1 = floorNodes.find((n) => n.id === u);
                  const n2 = floorNodes.find((n) => n.id === v);
                  if (!n1 || !n2) return null;
                  return (
                    <line
                      key={`${u}-${v}`}
                      x1={n1.x}
                      y1={n1.y}
                      x2={n2.x}
                      y2={n2.y}
                      stroke="#cbd5e1"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                  );
                })}

                {/* Active A* Shortest Path */}
                {floorPathPoints && (
                  <polyline
                    points={floorPathPoints}
                    fill="none"
                    stroke="#198754"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Nodes / Rooms */}
                {floorNodes.map((node) => {
                  const isStart = node.id === startId;
                  const isGoal = node.id === goalId;
                  const onPath = pathNodeIds.has(node.id);

                  const fill = isStart
                    ? '#0f5132'
                    : isGoal
                      ? '#c81e1e'
                      : onPath
                        ? '#d1e7dd'
                        : '#ffffff';
                  const stroke = isStart || isGoal ? '#ffffff' : onPath ? '#198754' : '#94a3b8';

                  return (
                    <g
                      key={node.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelectGoal(node.id)}
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isStart || isGoal ? 15 : 11}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth="2.5"
                      />
                      <rect
                        x={node.x - 62}
                        y={node.y + 18}
                        width="124"
                        height="24"
                        rx="6"
                        fill={isGoal ? '#fef2f2' : '#ffffff'}
                        stroke={isGoal ? '#fecaca' : '#e2e8f0'}
                      />
                      <text
                        x={node.x}
                        y={node.y + 34}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isStart || isGoal ? '700' : '600'}
                        fill={isGoal ? '#9b1c1c' : '#1e293b'}
                      >
                        {node.short}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right: Controls & Turn-by-turn A* Directions */}
          <div className="map-controls-card">
            <h3 className="map-controls-title">
              <Navigation size={18} />
              <span>Tìm đường nhanh trong bệnh viện</span>
            </h3>

            <div className="map-select-group">
              <label>
                Điểm xuất phát
                <select value={startId} onChange={(e) => setStartId(e.target.value)}>
                  {MAP_NODES.map((n) => (
                    <option key={n.id} value={n.id}>
                      [Tầng {n.floor}] {n.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Điểm cần đến
                <select value={goalId} onChange={(e) => handleSelectGoal(e.target.value)}>
                  {MAP_NODES.map((n) => (
                    <option key={n.id} value={n.id}>
                      [Tầng {n.floor}] {n.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {route && (
              <div className="map-route-summary">
                <div className="map-route-metrics">
                  <span>
                    <Footprints size={15} /> Khoảng cách: <strong>~{route.totalDistanceMeters}m</strong>
                  </span>
                  <span>
                    <MapPin size={15} /> Thời gian: <strong>~{route.estimatedMinutes} phút</strong>
                  </span>
                </div>

                <ol className="map-steps-list">
                  {route.steps.length === 0 ? (
                    <li>Bạn đang ở ngay tại điểm đến.</li>
                  ) : (
                    route.steps.map((step, idx) => <li key={idx}>{step}</li>)
                  )}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
