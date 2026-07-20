# MaintenanceFlow - Equipment Maintenance Management System

Hệ thống quản lý bảo trì-sửa chữa thiết bị sử dụng kiến trúc **Microservices**

## 🏗️ Kiến Trúc Hệ Thống

```
┌─────────────┐
│   Client    │
│ (React/Web) │
└──────┬──────┘
       │
┌──────▼──────────────────────────┐
│      API Gateway (Port 3000)     │
│  - JWT Authentication           │
│  - Role-based Authorization     │
│  - Request Routing              │
└──────┬──────────────────────────┘
       │
┌──────┴─────────────────────────────────────────┐
│          Service Registry (Eureka/Consul)      │
└──────────────────────────────────────────────┘
       │
   ┌───┴────────────────────────────────────────────────────────┐
   │                                                              │
┌──▼────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────▼────┐
│ User Service  │  │Device Service│  │Maint Service │  │Inventory   │
│ (Port 3001)   │  │ (Port 3002)  │  │ (Port 3003)  │  │(Port 3004) │
└──┬────────────┘  └──────────────┘  └──────────────┘  └────────────┘
   │
┌──▼────────────┐  ┌──────────────┐  ┌──────────────┐
│Notification   │  │ AI Assistant │  │ Report       │
│(Port 3005)    │  │ (Port 3006)  │  │ (Port 3007)  │
└───────────────┘  └──────────────┘  └──────────────┘
       │
   ┌───┴────────────────┐
   │ Message Broker     │
   │ (RabbitMQ/Kafka)   │
   └────────────────────┘
       │
┌──────▼──────────────┐
│   PostgreSQL + Neon │
│   (Distributed DB)  │
└─────────────────────┘
```

## 🚀 Các Service Chính

| Service | Port | Mô Tả |
|---------|------|-------|
| API Gateway | 3000 | Điểm truy cập duy nhất, quản lý auth, routing |
| User Service | 3001 | Quản lý user, authentication, authorization, role |
| Device Service | 3002 | Quản lý danh mục thiết bị, cấu hình, tình trạng |
| Maintenance Service | 3003 | Tiếp nhận, xử lý yêu cầu bảo trì/sửa chữa |
| Inventory Service | 3004 | Quản lý kho vật tư, linh kiện, cấp phát/thu hồi |
| Notification Service | 3005 | Gửi thông báo (email, SMS, real-time) |
| AI Assistant Service | 3006 | Tích hợp Gemini API, tư vấn sửa chữa |
| Report Service | 3007 | Thống kê, báo cáo, phân tích |

## 👥 Role-Based Access Control

```
ADMIN
  ├─ Quản lý toàn bộ hệ thống
  ├─ Quản lý tài khoản người dùng
  └─ Xem báo cáo toàn hệ thống

MANAGER
  ├─ Duyệt/từ chối yêu cầu sửa chữa
  ├─ Quản lý nhân viên
  ├─ Kiểm soát kho vật tư
  └─ Lập kế hoạch bảo trì

MAINTENANCE_STAFF
  ├─ Tiếp nhận yêu cầu sửa chữa
  ├─ Dùng AI ChatBot tư vấn
  ├─ Cập nhật tiến độ sửa chữa
  └─ Yêu cầu linh kiện

USER
  ├─ Đề nghị sửa/thay thế thiết bị
  ├─ Xem lịch sử thiết bị
  ├─ Yêu cầu cấp/trả thiết bị
  └─ Xác nhận nghiệm thu
```

## 🔐 Authentication Flow

```
1. User login via API Gateway
   ↓
2. API Gateway gửi credentials tới User Service
   ↓
3. User Service xác thực, sinh JWT Token
   ↓
4. Client nhận JWT Token
   ↓
5. Mỗi request gửi kèm JWT trong Authorization header
   ↓
6. API Gateway verify JWT trước khi routing tới service
   ↓
7. Service nhận request đã được authenticate
```

## 📦 Công Nghệ Sử Dụng

- **Backend Runtime**: Node.js v18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **API Gateway**: Express-based Gateway
- **Message Broker**: RabbitMQ / Kafka (optional)
- **Service Discovery**: Manual Config (có thể upgrade lên Eureka/Consul)
- **Containerization**: Docker & Docker Compose
- **AI Integration**: Google Gemini API

## 🛠️ Cài Đặt & Chạy

### 1. Clone và cài dependencies
```bash
cd MaintenanceFlow
npm install

# Cài cho từng service
cd api-gateway && npm install
cd ../services/user-service && npm install
# ... và các services khác
```

### 2. Cấu hình Environment Variables
```bash
# Tạo .env file cho mỗi service
# Xem .env.example trong từng folder
```

### 3. Chạy toàn bộ hệ thống
```bash
# Sử dụng docker-compose
docker-compose up -d

# Hoặc chạy từng service riêng
cd api-gateway && npm run dev
```

## 📚 Tài Liệu API

- [API Gateway Docs](./api-gateway/README.md)
- [User Service Docs](./services/user-service/README.md)
- [Device Service Docs](./services/device-service/README.md)
- [Maintenance Service Docs](./services/maintenance-service/README.md)
- [Inventory Service Docs](./services/inventory-service/README.md)
- [Notification Service Docs](./services/notification-service/README.md)
- [AI Assistant Service Docs](./services/ai-assistant-service/README.md)
- [Report Service Docs](./services/report-service/README.md)

## 🎯 Kế Hoạch Phát Triển

**Ngày 18: ✅ Boilerplate & Authentication**
- [x] Tạo cấu trúc folder cho 7 services
- [x] Setup API Gateway
- [x] Tạo User Service với JWT Authentication
- [x] Implement Role-Based Access Control
- [x] Service Discovery cơ bản

**Ngày 19-20**: API CRUD & Inventory Management
**Ngày 21-22**: Inter-service Communication & Real-time Notifications
**Ngày 23**: Testing & Optimization
**Ngày 24**: Docker & Deployment
**Ngày 25**: Final Testing

## 📖 Cấu Trúc Thư Mục Chi Tiết

```
MaintenanceFlow/
├── api-gateway/               # API Gateway service
│   ├── src/
│   │   ├── middleware/        # Auth middleware, error handling
│   │   ├── routes/            # Gateway routes
│   │   ├── config/            # Cấu hình
│   │   └── index.ts           # Entry point
│   ├── .env.example
│   └── package.json
│
├── services/
│   ├── user-service/          # User & Auth Service
│   ├── device-service/        # Device Management Service
│   ├── maintenance-service/   # Maintenance Requests Service
│   ├── inventory-service/     # Inventory Management Service
│   ├── notification-service/  # Notifications Service
│   ├── ai-assistant-service/  # AI Chatbot Service
│   └── report-service/        # Reports & Analytics Service
│
├── shared/                    # Shared types, utils, constants
│   ├── types/
│   ├── constants/
│   ├── utils/
│   └── interfaces/
│
├── docker-compose.yml         # Docker Compose cho toàn hệ thống
├── .env.example              # Environment variables template
└── README.md                 # Documentation (file này)
```

---

**Được tạo bởi**: GitHub Copilot  
**Ngày**: 2026-07-18  
**Status**: 🟢 Ready for Development
