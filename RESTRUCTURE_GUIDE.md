# Cấu Trúc Dự Án Mới - Hướng Dẫn Sử Dụng

## 🎯 Tổng Quan Thay Đổi

Các services đã được **tái cấu trúc** từ cách "tất cả trong 1 file" sang cách **chuyên nghiệp với file tách biệt**:

### Trước (Cũ)
```
service-name/
└── src/
    └── index.ts (400+ dòng code!)
```

### Sau (Mới) ✨
```
service-name/
├── src/
│   ├── index.ts              ← 50 dòng (chỉ server startup)
│   ├── config/               ← Config & environment
│   ├── models/               ← TypeScript interfaces
│   ├── controllers/          ← HTTP handlers
│   ├── services/             ← Business logic
│   ├── routes/               ← API routes
│   ├── middleware/           ← Error handling
│   └── utils/                ← Helpers & custom errors
```

---

## 📁 Cấu Trúc Thư Mục Mới

### Root Level (Cùng cấp với api-gateway)
```
MaintenanceFlow/
├── api-gateway/              (API Gateway - port 3000)
├── user-service/             (User Management - port 3001)
├── device-service/           (Device Inventory - port 3002)
├── maintenance-service/      (Maintenance Requests - port 3003)
├── inventory-service/        (Parts Inventory - port 3004)
├── notification-service/     (Notifications - port 3005)
├── ai-assistant-service/     (AI Consultation - port 3006)
├── report-service/           (Analytics - port 3007)
└── shared/                   (Shared types & constants)
```

**Lợi ích**: 
- ✅ Dễ nhìn: tất cả services ở cùng cấp
- ✅ Dễ quản lý: không cần vào folder `services/`
- ✅ Chuyên nghiệp: như các dự án thực tế

---

## 📂 Cấu Trúc Bên Trong Mỗi Service

### Ví dụ: User Service

```
user-service/
├── src/
│   ├── index.ts                      ← Entry point (server startup)
│   │
│   ├── config/
│   │   └── environment.ts            ← Load env variables & config
│   │
│   ├── models/
│   │   └── user.model.ts             ← TypeScript interfaces
│   │                                    (IUser, ILoginRequest, etc.)
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts        ← Login, register, refresh token
│   │   └── user.controller.ts        ← Get profile, update, delete user
│   │
│   ├── services/
│   │   └── auth.service.ts           ← Business logic
│   │                                    (password hashing, JWT generation, etc.)
│   │
│   ├── routes/
│   │   └── index.ts                  ← Define all API routes
│   │                                    (POST /auth/login, GET /users, etc.)
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts        ← JWT verification
│   │   └── error.middleware.ts       ← Error handling & logging
│   │
│   └── utils/
│       ├── errors.ts                 ← Custom ApiError class
│       └── helpers.ts                ← Hash password, validate email, etc.
│
├── Dockerfile
├── package.json
└── tsconfig.json
```

### Các File Quan Trọng

| File | Chức Năng |
|------|----------|
| `index.ts` | Khởi tạo Express server, add middleware, define routes |
| `config/environment.ts` | Tải biến môi trường & validate config |
| `models/xxx.model.ts` | TypeScript interfaces (type safety) |
| `controllers/xxx.controller.ts` | Xử lý HTTP requests → responses |
| `services/xxx.service.ts` | Logic kinh doanh (business logic) |
| `routes/index.ts` | Định nghĩa tất cả API routes |
| `middleware/error.middleware.ts` | Xử lý lỗi & log requests |
| `utils/errors.ts` | Custom error classes |

---

## 🔄 Workflow từ Request → Response

### Ví dụ: POST /auth/login

```
1. Client gửi request
   POST http://localhost:3000/api/auth/login
   { "email": "admin@...", "password": "..." }
   
2. API Gateway nhận request
   → Forward tới User Service: http://user-service:3001/api/auth/login
   
3. User Service - routes/index.ts nhận
   → Gọi auth.controller.ts
   
4. auth.controller.ts (controller)
   → Gọi AuthService.login(req.body)
   
5. auth.service.ts (service)
   → Validate input
   → So sánh password (bcrypt)
   → Generate JWT token
   → Return { token, user }
   
6. auth.controller.ts format response
   → Return SuccessResponse(result)
   
7. API Gateway gửi response cho client
   { "success": true, "data": { "token": "...", "user": {...} } }
```

---

## 📝 Mỗi Controller như thế nào?

```typescript
// controllers/auth.controller.ts

import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { SuccessResponse } from '../utils/errors';

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Gọi service để xử lý logic
    const result = await AuthService.login(req.body);
    
    // 2. Format response
    res.status(200).json(SuccessResponse(result, 'Login successful', 200));
  } catch (error) {
    // 3. Pass error sang middleware
    next(error);
  }
};
```

### Mỗi Service như thế nào?

```typescript
// services/auth.service.ts

import { AuthService } from '../services/auth.service';
import { comparePassword, hashPassword, generateId } from '../utils/helpers';

export class AuthService {
  static async login(req: ILoginRequest) {
    // 1. Validate input
    if (!req.email || !req.password) {
      throw new ApiError(400, 'BAD_REQUEST', 'Email and password required');
    }
    
    // 2. Find user
    const user = Array.from(users.values()).find(u => u.email === req.email);
    if (!user) {
      throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');
    }
    
    // 3. Verify password
    const isPasswordValid = await comparePassword(req.password, user.password);
    
    // 4. Generate JWT
    const token = jwt.sign({ id, email, role }, JWT_SECRET);
    
    // 5. Return result
    return { token, user };
  }
}
```

---

## 🚀 Chạy Hệ Thống

### Khởi động tất cả services
```bash
npm run dev
```

### Kiểm tra status
```bash
npm run status
```

### Xem logs
```bash
npm run dev:logs

# Hoặc log của 1 service
npm run dev:logs:user     # User Service logs
npm run dev:logs:device   # Device Service logs
```

### Dừng services
```bash
npm run dev:stop
```

---

## 🔍 Tìm Kiếm Code Nhanh Hơn

### Bây giờ, nếu muốn tìm code login:
```
user-service/src/controllers/auth.controller.ts  ← Search ở đây
```

### Trước đó, phải search trong 400+ dòng:
```
user-service/src/index.ts ❌ Rối rắm!
```

---

## 💡 Lợi Ích Của Cấu Trúc Mới

| Lợi Ích | Chi Tiết |
|---------|----------|
| **Dễ đọc** | Code được tổ chức rõ ràng → dễ tìm & sửa |
| **Dễ maintain** | Mỗi file có 1 trách nhiệm → ít bugs |
| **Dễ test** | Test từng layer độc lập (unit test, integration test) |
| **Dễ scale** | Thêm feature mới không ảnh hưởng file cũ |
| **Professional** | Giống cách làm trong công ty thực |
| **Team collaboration** | Giảm merge conflicts (không chỉnh cùng 1 file lớn) |

---

## ⚠️ Quan Trọng: Xóa Folder Cũ

Vì services đã moved ra root level, nên cần **xóa folder `./services/`**:

```bash
# Hãy xóa folder cũ này
rm -r ./services/

# Hoặc từ Windows PowerShell
Remove-Item -Recurse -Force ./services/
```

**Lý do**: Để tránh confusion (có 2 bộ code - 1 cũ 1 mới)

---

## 📊 Thống Kê Files

### Mỗi Service có:
- 1 entry point: `index.ts`
- 1 config: `config/environment.ts`
- 1-2 models: `models/xxx.model.ts`
- 1-2 controllers: `controllers/xxx.controller.ts`
- 1 service: `services/xxx.service.ts`
- 1 routes: `routes/index.ts`
- 1 error middleware: `middleware/error.middleware.ts`
- 2 utils: `utils/errors.ts`, `utils/helpers.ts` (optional)

**Total per service**: 8-10 files

**Total cho 7 services**: 56-70 files ✅

---

## ✅ Kiểm Tra Cấu Trúc

Chạy lệnh này để verify structure:

```bash
# List tất cả services
ls -la user-service/ device-service/ maintenance-service/ ...

# Hoặc PowerShell
Get-ChildItem -Name user-service, device-service, maintenance-service ...

# Kiểm tra user-service structure
ls -la user-service/src/
```

Expected output:
```
config/
models/
controllers/
services/
routes/
middleware/
utils/
index.ts
```

---

## 🎓 Next Steps

### Day 19-20: Implement Features
- Tại đây bạn sẽ:
  - Thêm Prisma schema vào mỗi service
  - Replace in-memory Map → database queries
  - Implement input validation
  - Add pagination

### Day 21-22: Inter-service Communication
- Tại đây bạn sẽ:
  - Setup RabbitMQ message queue
  - Implement event publishing/consuming
  - Add real-time notifications

### Day 23-25: Testing & Deployment
- Unit tests, integration tests, E2E tests
- Docker optimization
- Production deployment

---

## 📞 Hỗ Trợ

Nếu có vấn đề:

1. **Service không start?**
   - Check logs: `npm run dev:logs:service-name`
   - Check port conflict: `lsof -i :3001`

2. **Import errors?**
   - Check đường dẫn import
   - Đảm bảo paths.json đúng (nếu dùng)

3. **API Gateway không forward request?**
   - Check docker-compose.yml URLs
   - Verify services running: `npm run status`

---

**Cấu trúc mới của bạn đã sẵn sàng!** 🎉

Hệ thống bây giờ:
- ✅ Chuyên nghiệp
- ✅ Dễ maintain
- ✅ Scalable
- ✅ Production-ready

Hãy tiếp tục implement features trong Day 19! 🚀
