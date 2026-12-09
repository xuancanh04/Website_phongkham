import { useState, useEffect, useCallback } from 'react';
import {
  FileText,
  Upload,
  Trash2,
  RefreshCw,
  Database,
  Send,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Plus
} from 'lucide-react';
import { apiRequest, apiUploadFile } from '../services/api';

const CATEGORIES = [
  { value: 'BHYT', label: 'Quy trình BHYT' },
  { value: 'PRICING', label: 'Bảng giá & Viện phí' },
  { value: 'LAB_GUIDE', label: 'Hướng dẫn Xét nghiệm' },
  { value: 'SPECIALTY', label: 'Chuyên khoa' },
  { value: 'BOOKING', label: 'Đặt lịch & QR' },
  { value: 'EMERGENCY', label: 'Cấp cứu & Liên hệ' },
  { value: 'GENERAL', label: 'Tài liệu chung' }
];

export default function AdminRagPanel({ showToast }) {
  const [docs, setDocs] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // Upload PDF/Word state
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadCategory, setUploadCategory] = useState('GENERAL');
  const [uploading, setUploading] = useState(false);

  // Quick Text Ingest state
  const [textTitle, setTextTitle] = useState('');
  const [textCategory, setTextCategory] = useState('GENERAL');
  const [textContent, setTextContent] = useState('');
  const [ingestingText, setIngestingText] = useState(false);

  // T08.04 Live test state
  const [testQuestion, setTestQuestion] = useState('');
  const [testAnswer, setTestAnswer] = useState(null);
  const [testing, setTesting] = useState(false);

  const loadRagData = useCallback(async () => {
    setLoading(true);
    const [statusRes, docsRes] = await Promise.all([
      apiRequest('/rag/status', { role: 'ADMIN' }),
      apiRequest('/rag/documents', { role: 'ADMIN' })
    ]);
    setLoading(false);

    if (statusRes.ok && statusRes.data) setStatus(statusRes.data);
    if (docsRes.ok && docsRes.data) setDocs(docsRes.data.items || []);
  }, []);

  useEffect(() => {
    loadRagData();
  }, [loadRagData]);

  const handleUploadFile = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Vui lòng chọn file PDF, Word (.docx), MD hoặc TXT', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    if (uploadTitle.trim()) formData.append('title', uploadTitle.trim());
    formData.append('category', uploadCategory);

    setUploading(true);
    const res = await apiUploadFile('/rag/documents/upload', formData, { role: 'ADMIN' });
    setUploading(false);

    if (res.ok) {
      showToast(`Đã nạp "${res.data?.document?.title || selectedFile.name}" (${res.data?.chunksCreated || 0} chunks)`);
      setSelectedFile(null);
      setUploadTitle('');
      loadRagData();
    } else {
      showToast(res.message || 'Lỗi khi tải lên tài liệu RAG', 'error');
    }
  };

  const handleIngestText = async (e) => {
    e.preventDefault();
    if (!textTitle.trim() || textContent.trim().length < 20) {
      showToast('Nhập tiêu đề và nội dung tối thiểu 20 ký tự', 'error');
      return;
    }

    setIngestingText(true);
    const res = await apiRequest('/rag/documents/text', {
      method: 'POST',
      role: 'ADMIN',
      body: {
        title: textTitle.trim(),
        category: textCategory,
        content: textContent.trim()
      }
    });
    setIngestingText(false);

    if (res.ok) {
      showToast(`Đã nạp tri thức mới "${textTitle.trim()}" (${res.data?.chunksCreated || 0} chunks)`);
      setTextTitle('');
      setTextContent('');
      loadRagData();
    } else {
      showToast(res.message || 'Không thể nạp tài liệu văn bản', 'error');
    }
  };

  const handleSeedDefaults = async () => {
    setLoading(true);
    const res = await apiRequest('/rag/seed-defaults', { method: 'POST', role: 'ADMIN' });
    setLoading(false);
    if (res.ok) {
      showToast(`Đã nạp ${res.data?.total || 6} tài liệu bệnh viện mẫu vào kho tri thức`);
      loadRagData();
    } else {
      showToast(res.message || 'Lỗi nạp tài liệu mẫu', 'error');
    }
  };

  const handleDeleteDoc = async (doc) => {
    const res = await apiRequest(`/rag/documents/${doc.id}`, {
      method: 'DELETE',
      role: 'ADMIN'
    });
    if (res.ok) {
      showToast(`Đã xóa tài liệu "${doc.title}"`);
      loadRagData();
    } else {
      showToast(res.message || 'Không thể xóa tài liệu', 'error');
    }
  };

  const handleTestRag = async (e) => {
    e.preventDefault();
    if (!testQuestion.trim()) return;
    setTesting(true);
    const res = await apiRequest('/rag/chat', {
      method: 'POST',
      role: 'ADMIN',
      body: { question: testQuestion.trim(), topK: 4 }
    });
    setTesting(false);
    if (res.ok && res.data) {
      setTestAnswer(res.data);
    } else {
      showToast(res.message || 'Lỗi kiểm thử RAG', 'error');
    }
  };

  return (
    <div className="admin-stack">
      {/* 1. STATUS BAR */}
      <div className="admin-panel">
        <div className="admin-toolbar" style={{ marginBottom: 0 }}>
          <div>
            <h3 style={{ margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database size={18} />
              Kho Tri Thức Chatbot AI (RAG &amp; pgvector)
            </h3>
            <span className="td-secondary">
              {status
                ? `${status.documentCount} tài liệu · ${status.chunkCount} vector chunks · Chế độ: ${
                    status.pgvectorEnabled ? 'pgvector HNSW' : 'PostgreSQL Cosine'
                  }`
                : 'Đang kết nối máy chủ Backend RAG...'}
            </span>
          </div>
          <div className="admin-toolbar-actions">
            <button type="button" className="btn-admin-outline" onClick={loadRagData} disabled={loading}>
              <RefreshCw size={14} /> Làm mới
            </button>
            <button type="button" className="btn-admin-primary" onClick={handleSeedDefaults} disabled={loading}>
              <BookOpen size={14} /> Nạp 6 tài liệu mẫu
            </button>
          </div>
        </div>
      </div>

      {/* 2. UPLOAD PDF/WORD & QUICK TEXT INGEST */}
      <div className="rag-admin-grid">
        <form className="admin-panel" onSubmit={handleUploadFile}>
          <h4 style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Upload size={16} /> Tải lên file PDF / Word (.docx)
          </h4>
          <div className="admin-form-stack">
            <label className="admin-field-label">
              Chọn file (.pdf, .docx, .md, .txt)
              <input
                type="file"
                accept=".pdf,.docx,.md,.txt"
                className="admin-input"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              />
            </label>
            <label className="admin-field-label">
              Tiêu đề tài liệu (tùy chọn)
              <input
                type="text"
                className="admin-input"
                placeholder="VD: Quy định BHYT mới 2026"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
              />
            </label>
            <label className="admin-field-label">
              Danh mục
              <select
                className="admin-select"
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn-admin-primary" disabled={uploading}>
              <Upload size={14} /> {uploading ? 'Đang tách đoạn & tạo vector...' : 'Tải lên & Nạp RAG'}
            </button>
          </div>
        </form>

        <form className="admin-panel" onSubmit={handleIngestText}>
          <h4 style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={16} /> Cập nhật nhanh tri thức văn bản
          </h4>
          <div className="admin-form-stack">
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '10px' }}>
              <input
                type="text"
                className="admin-input"
                placeholder="Tiêu đề tài liệu..."
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
              />
              <select
                className="admin-select"
                value={textCategory}
                onChange={(e) => setTextCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={4}
              className="admin-input"
              style={{ height: 'auto', padding: '10px' }}
              placeholder="Dán thông báo lịch trực lễ, bảng giá mới hoặc hướng dẫn khám bệnh..."
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
            />
            <button type="submit" className="btn-admin-primary" disabled={ingestingText}>
              <CheckCircle2 size={14} /> {ingestingText ? 'Đang nạp...' : 'Lưu vào kho tri thức ngay'}
            </button>
          </div>
        </form>
      </div>

      {/* 3. DOCUMENTS TABLE */}
      <div className="admin-panel">
        <h4 style={{ margin: '0 0 12px 0' }}>Danh sách tài liệu đã lập chỉ mục ({docs.length})</h4>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tiêu đề</th>
                <th>Tên file</th>
                <th>Danh mục</th>
                <th>Chunks</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {docs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                    Chưa có tài liệu nào trong kho tri thức. Nhấn &quot;Nạp 6 tài liệu mẫu&quot; hoặc tải file lên.
                  </td>
                </tr>
              ) : (
                docs.map((doc) => (
                  <tr key={doc.id}>
                    <td><strong>{doc.title}</strong></td>
                    <td className="td-secondary">
                      <FileText size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                      {doc.fileName}
                    </td>
                    <td><span className="admin-badge badge-confirmed">{doc.category}</span></td>
                    <td>{doc.chunkCount}</td>
                    <td><span className="admin-badge badge-completed">{doc.status}</span></td>
                    <td>
                      <button
                        type="button"
                        className="btn-admin-outline btn-admin-sm"
                        style={{ color: '#c51624', borderColor: '#fecaca' }}
                        onClick={() => handleDeleteDoc(doc)}
                      >
                        <Trash2 size={13} /> Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. T08.04 LIVE TEST */}
      <div className="admin-panel">
        <h4 style={{ margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={16} /> Kiểm thử cập nhật tri thức động (T08.04)
        </h4>
        <form onSubmit={handleTestRag} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="admin-input"
            style={{ flex: 1, minWidth: '240px' }}
            placeholder="Hỏi thử nội dung vừa upload để kiểm tra Chatbot trả lời ngay..."
            value={testQuestion}
            onChange={(e) => setTestQuestion(e.target.value)}
          />
          <button type="submit" className="btn-admin-primary" disabled={testing}>
            <Send size={14} /> {testing ? 'Đang truy xuất...' : 'Kiểm thử RAG'}
          </button>
        </form>

        {testAnswer && (
          <div className="rag-admin-test-result">
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{testAnswer.answer}</div>
            {testAnswer.citations?.length > 0 && (
              <div className="td-secondary" style={{ marginTop: '8px' }}>
                Nguồn khớp ({testAnswer.retrievalBackend}):{' '}
                {testAnswer.citations.map((c) => `[${c.index}] ${c.title} (${c.score})`).join(' · ')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
