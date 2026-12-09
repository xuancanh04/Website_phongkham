import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquareText,
  X,
  Send,
  Calendar,
  BookOpen,
  AlertTriangle,
  Sparkles,
  Stethoscope,
  UserCheck,
  Loader2
} from 'lucide-react';
import { apiRequest } from '../services/api';

const QUICK_PROMPTS = [
  'Đi khám BHYT cần mang giấy tờ gì?',
  'Trước khi xét nghiệm máu có cần nhịn ăn không?',
  'Đau tức ngực nên khám chuyên khoa nào?'
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Xin chào! Tôi là Trợ lý AI hướng dẫn người bệnh của Bệnh viện Quân y 7A. Bạn có thể hỏi về thủ tục BHYT, bảng giá, chuẩn bị xét nghiệm hoặc triệu chứng để được gợi ý chuyên khoa phù hợp.',
  citations: [],
  disclaimer: '',
  suggestedSpecialties: [],
  suggestedDoctors: []
};

export default function ChatbotWidget({ onBookSuggestion }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [expandedCiteId, setExpandedCiteId] = useState(null);
  const messagesEndRef = useRef(null);
  const nextIdRef = useRef(1);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendQuestion = async (rawQuestion) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    const userMsg = {
      id: `u-${nextIdRef.current++}`,
      role: 'user',
      text: question
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const res = await apiRequest('/rag/chat', {
      method: 'POST',
      body: { question, topK: 4 }
    });

    setLoading(false);

    if (res.ok && res.data) {
      const payload = res.data;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${nextIdRef.current++}`,
          role: 'assistant',
          text: payload.answer || 'Đã nhận thông tin nhưng chưa có nội dung trả lời.',
          citations: Array.isArray(payload.citations) ? payload.citations : [],
          disclaimer: payload.disclaimer || '',
          suggestedSpecialties: Array.isArray(payload.suggestedSpecialties) ? payload.suggestedSpecialties : [],
          suggestedDoctors: Array.isArray(payload.suggestedDoctors) ? payload.suggestedDoctors : [],
          mode: payload.mode
        }
      ]);
      return;
    }

    // Fallback khi chưa bật Backend
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${nextIdRef.current++}`,
        role: 'assistant',
        text: res.networkError
          ? 'Hiện tại máy chủ AI Backend (cổng 4000) chưa được bật. Bạn vui lòng khởi động Backend để tra cứu kho tri thức RAG trực tiếp, hoặc liên hệ Tổng đài (028) 3836 6789.'
          : res.message || 'Không thể xử lý câu hỏi lúc này.',
        citations: [],
        disclaimer:
          'Thông tin chỉ mang tính tham khảo. Trường hợp cấp cứu vui lòng gọi (028) 3923 7801.',
        suggestedSpecialties: [],
        suggestedDoctors: []
      }
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleBookFromChat = (spec, doctor) => {
    if (onBookSuggestion) {
      onBookSuggestion({
        specialtyId: spec.slug || spec.id,
        doctorId: doctor?.id || '',
        symptoms: `Tư vấn từ Trợ lý AI: ${spec.name}`
      });
    }
    setIsOpen(false);
    const params = new URLSearchParams();
    if (spec.slug) params.set('khoa', spec.slug);
    if (doctor?.id) params.set('bacsi', doctor.id);
    navigate(`/dat-lich?${params.toString()}`);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          className="rag-chat-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Mở Trợ lý AI Bệnh viện Quân y 7A"
          title="Hỏi Trợ lý AI Bệnh viện Quân y 7A"
        >
          <MessageSquareText size={18} />
          <span>Trợ lý AI 7A</span>
        </button>
      )}

      {isOpen && (
        <div className="rag-chat-window" role="dialog" aria-label="Trợ lý AI Bệnh viện Quân y 7A">
          <div className="rag-chat-header">
            <div className="rag-chat-title-wrap">
              <div className="rag-chat-avatar">
                <Sparkles size={16} />
              </div>
              <div>
                <strong>Trợ lý AI Bệnh viện Quân y 7A</strong>
                <span>Hướng dẫn thủ tục BHYT & gợi ý chuyên khoa</span>
              </div>
            </div>
            <button
              type="button"
              className="rag-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng khung chat AI"
            >
              <X size={18} />
            </button>
          </div>

          <div className="rag-chat-body">
            {messages.map((msg) => (
              <div key={msg.id} className={`rag-msg-row ${msg.role}`}>
                <div className={`rag-msg-bubble ${msg.role}`}>
                  <div className="rag-msg-text">{msg.text}</div>

                  {/* T08.02: Actionable UI - Thẻ gợi ý chuyên khoa & nút Đặt lịch ngay */}
                  {msg.suggestedSpecialties && msg.suggestedSpecialties.length > 0 && (
                    <div className="rag-actionable-box">
                      <div className="rag-actionable-label">
                        <Stethoscope size={13} />
                        <span>Gợi ý chuyên khoa phù hợp</span>
                      </div>
                      {msg.suggestedSpecialties.map((spec) => {
                        const matchingDoc = (msg.suggestedDoctors || []).find(
                          (d) => d.specialtySlug === spec.slug
                        );
                        return (
                          <div key={spec.id} className="rag-specialty-card">
                            <div className="rag-specialty-info">
                              <strong>{spec.name}</strong>
                              <span>{spec.reason}</span>
                              {matchingDoc && (
                                <span className="rag-doc-hint">
                                  <UserCheck size={12} /> {matchingDoc.title} {matchingDoc.fullName}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              className="rag-book-btn"
                              onClick={() => handleBookFromChat(spec, matchingDoc)}
                            >
                              <Calendar size={13} />
                              <span>Đặt lịch ngay</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* T08.01: Nguồn trích dẫn tài liệu */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="rag-citations-box">
                      <div className="rag-citations-title">
                        <BookOpen size={12} />
                        <span>Nguồn tài liệu trích dẫn ({msg.citations.length})</span>
                      </div>
                      <div className="rag-citation-chips">
                        {msg.citations.map((cite) => {
                          const citeKey = `${msg.id}-${cite.index}`;
                          const isExpanded = expandedCiteId === citeKey;
                          return (
                            <div key={citeKey} className="rag-cite-item">
                              <button
                                type="button"
                                className={`rag-cite-chip ${isExpanded ? 'active' : ''}`}
                                onClick={() => setExpandedCiteId(isExpanded ? null : citeKey)}
                              >
                                [{cite.index}] {cite.title}
                              </button>
                              {isExpanded && (
                                <div className="rag-cite-snippet">
                                  {cite.snippet}
                                  <span className="rag-cite-file">Tài liệu: {cite.fileName}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* T08.01: Cảnh báo miễn trừ y khoa */}
                  {msg.disclaimer && (
                    <div className="rag-disclaimer-bar">
                      <AlertTriangle size={12} />
                      <span>{msg.disclaimer}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="rag-msg-row assistant">
                <div className="rag-msg-bubble assistant rag-typing">
                  <Loader2 size={15} className="spin" />
                  <span>Đang tra cứu kho tri thức Bệnh viện...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 2 && (
            <div className="rag-quick-prompts">
              {QUICK_PROMPTS.map((q) => (
                <button key={q} type="button" onClick={() => sendQuestion(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}

          <form className="rag-chat-footer" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi về BHYT, giá khám, chuyên khoa..."
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Gửi câu hỏi">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
