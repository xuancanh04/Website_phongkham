import { Request, Response } from 'express';

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Bệnh viện Quân y 7A - API Portal',
    version: '1.0.0',
    description:
      'Tài liệu & Giao diện kiểm thử API chính thức của hệ thống Bệnh viện Quân y 7A (Web Bệnh nhân, Web Admin, Mobile App & Chatbot AI RAG).'
  },
  servers: [
    {
      url: 'http://localhost:4000/api/v1',
      description: 'Local Development Server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  tags: [
    { name: 'Health', description: 'Kiểm tra trạng thái hệ thống & PostgreSQL' },
    { name: 'Auth', description: 'Đăng ký, Đăng nhập & Hồ sơ cá nhân' },
    { name: 'Appointments', description: 'Đặt lịch khám, QR Check-in & Điều phối' },
    { name: 'Specialties', description: 'Danh mục Chuyên khoa' },
    { name: 'Doctors', description: 'Đội ngũ Bác sĩ' },
    { name: 'Schedules', description: 'Lịch làm việc & Khung giờ trống' },
    { name: 'Clinics', description: 'Phòng khám & Bản đồ nội viện' },
    { name: 'Articles', description: 'Tin tức & Truyền thông' },
    { name: 'Inquiries', description: 'Hỏi đáp & Yêu cầu tư vấn' },
    { name: 'Notifications', description: 'Thông báo & Nhắc lịch hẹn' },
    { name: 'RAG Chatbot', description: 'Kho tri thức AI (pgvector) & Hỏi đáp' }
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Kiểm tra trạng thái API & Database',
        responses: { '200': { description: 'OK' } }
      }
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Đăng ký tài khoản bệnh nhân mới',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['fullName', 'phone', 'email', 'password'],
                properties: {
                  fullName: { type: 'string', example: 'Nguyễn Văn An' },
                  phone: { type: 'string', example: '0901234567' },
                  email: { type: 'string', example: 'nguyenvanan@gmail.com' },
                  password: { type: 'string', example: 'MatKhau@123' },
                  gender: { type: 'string', example: 'MALE' },
                  bhytNumber: { type: 'string', example: 'DN4790123456789' }
                }
              }
            }
          }
        },
        responses: { '201': { description: 'Tạo tài khoản thành công' } }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Đăng nhập (Email hoặc SĐT) để lấy JWT Token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['identifier', 'password'],
                properties: {
                  identifier: { type: 'string', example: 'benhnhan.demo@gmail.com' },
                  password: { type: 'string', example: 'BenhNhan@2026' }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Đăng nhập thành công' } }
      }
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Lấy thông tin tài khoản đang đăng nhập',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Thông tin người dùng' } }
      }
    },
    '/specialties': {
      get: {
        tags: ['Specialties'],
        summary: 'Lấy danh sách chuyên khoa',
        responses: { '200': { description: 'Danh sách chuyên khoa' } }
      }
    },
    '/doctors': {
      get: {
        tags: ['Doctors'],
        summary: 'Lấy danh sách bác sĩ',
        responses: { '200': { description: 'Danh sách bác sĩ' } }
      }
    },
    '/schedules': {
      get: {
        tags: ['Schedules'],
        summary: 'Lấy lịch làm việc của bác sĩ',
        responses: { '200': { description: 'Danh sách lịch làm việc' } }
      }
    },
    '/clinics': {
      get: {
        tags: ['Clinics'],
        summary: 'Lấy danh sách phòng khám (Tầng 1 & 2)',
        responses: { '200': { description: 'Danh sách phòng khám' } }
      }
    },
    '/appointments': {
      get: {
        tags: ['Appointments'],
        summary: 'Lấy danh sách lịch hẹn (Admin / Bệnh nhân)',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Danh sách lịch hẹn' } }
      },
      post: {
        tags: ['Appointments'],
        summary: 'Đặt lịch khám bệnh mới (trả về mã phiếu + QR)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['patientName', 'patientPhone', 'specialtyId', 'appointmentDate', 'timeSlot'],
                properties: {
                  patientName: { type: 'string', example: 'Nguyễn Văn A' },
                  patientPhone: { type: 'string', example: '0912345678' },
                  specialtyId: { type: 'string', example: 'noi-tim-mach' },
                  appointmentDate: { type: 'string', example: '2026-12-28' },
                  timeSlot: { type: 'string', example: '07:00 - 08:30 (Ca 1)' },
                  symptoms: { type: 'string', example: 'Đau ngực nhẹ khi gắng sức' }
                }
              }
            }
          }
        },
        responses: { '201': { description: 'Đặt lịch thành công' } }
      }
    },
    '/articles': {
      get: {
        tags: ['Articles'],
        summary: 'Lấy danh sách bài viết tin tức & truyền thông',
        responses: { '200': { description: 'Danh sách bài viết' } }
      }
    },
    '/inquiries': {
      get: {
        tags: ['Inquiries'],
        summary: 'Lấy danh sách câu hỏi & yêu cầu tư vấn',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Danh sách yêu cầu tư vấn' } }
      },
      post: {
        tags: ['Inquiries'],
        summary: 'Gửi câu hỏi / yêu cầu tư vấn mới',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'phone', 'question'],
                properties: {
                  name: { type: 'string', example: 'Trần Thị B' },
                  phone: { type: 'string', example: '0909123456' },
                  question: { type: 'string', example: 'Thứ 7 bệnh viện có khám BHYT không?' }
                }
              }
            }
          }
        },
        responses: { '201': { description: 'Gửi yêu cầu thành công' } }
      }
    },
    '/notifications': {
      get: {
        tags: ['Notifications'],
        summary: 'Lấy danh sách thông báo của người dùng',
        security: [{ bearerAuth: [] }],
        responses: { '200': { description: 'Danh sách thông báo' } }
      }
    },
    '/rag/documents': {
      get: {
        tags: ['RAG Chatbot'],
        summary: 'Xem danh sách tài liệu đã nạp vào kho tri thức AI',
        responses: { '200': { description: 'Danh sách tài liệu RAG' } }
      }
    },
    '/rag/ask': {
      post: {
        tags: ['RAG Chatbot'],
        summary: 'Hỏi đáp Chatbot AI RAG kèm trích dẫn nguồn & gợi ý chuyên khoa',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['question'],
                properties: {
                  question: { type: 'string', example: 'Đi khám BHYT cần mang giấy tờ gì?' }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Câu trả lời từ RAG' } }
      }
    }
  }
};

export function renderSwaggerHtml(_req: Request, res: Response) {
  res.removeHeader('Content-Security-Policy');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(`<!DOCTYPE html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BVQY 7A - API Docs (Swagger UI)</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body { margin: 0; background: #f8fafc; }
      .swagger-ui .topbar { background-color: #198754; }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      window.onload = function () {
        SwaggerUIBundle({
          url: '/api/v1/openapi.json',
          dom_id: '#swagger-ui',
          deepLinking: true,
          persistAuthorization: true
        });
      };
    </script>
  </body>
</html>`);
}
