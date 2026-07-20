# Role Permission Matrix

## Legend
- ✅ Allowed
- ❌ Not Allowed

| API | ADMIN | MANAGER | MAINTENANCE_STAFF | USER |
|---|---|---|---|---|
| Login | ✅ | ✅ | ✅ | ✅ |
| Activate account | ✅ | ✅ | ✅ | ✅ |
| Forgot password | ✅ | ✅ | ✅ | ✅ |
| Change password | ✅ | ✅ | ✅ | ✅ |
| Create user | ✅ | ❌ | ❌ | ❌ |
| List users | ✅ | ✅ | ❌ | ❌ |
| View user detail | ✅ | ✅ | ✅ | ✅ (self) |
| Update user | ✅ | ✅ (limited) | ❌ | ❌ |
| Create department | ✅ | ❌ | ❌ | ❌ |
| List departments | ✅ | ✅ | ✅ | ✅ |
| Create device | ✅ | ✅ | ❌ | ❌ |
| Update device | ✅ | ✅ | ❌ | ❌ |
| View devices | ✅ | ✅ | ✅ | ✅ |
| Create maintenance request | ✅ | ✅ | ✅ | ✅ |
| Approve maintenance request | ✅ | ✅ | ❌ | ❌ |
| Assign technician | ✅ | ✅ | ❌ | ❌ |
| Start repair | ✅ | ❌ | ✅ | ❌ |
| Complete repair | ✅ | ❌ | ✅ | ❌ |
| Close maintenance request | ✅ | ✅ | ❌ | ❌ |
| Create inventory item | ✅ | ✅ | ❌ | ❌ |
| Import stock | ✅ | ✅ | ❌ | ❌ |
| Export stock | ✅ | ✅ | ✅ | ❌ |
| View inventory | ✅ | ✅ | ✅ | ✅ |
| Send email notification | ✅ | ✅ | ✅ | ❌ |
| Create in-app notification | ✅ | ✅ | ✅ | ❌ |
| Read notifications | ✅ | ✅ | ✅ | ✅ |
| View reports | ✅ | ✅ | ❌ | ❌ |
