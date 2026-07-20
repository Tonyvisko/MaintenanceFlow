# Error Code Standard

## 1. Common Error Codes

| Code | HTTP Status | Meaning |
|---|---:|---|
| INVALID_REQUEST | 400 | Request payload is invalid |
| VALIDATION_ERROR | 400 | Required fields or format invalid |
| UNAUTHORIZED | 401 | Authentication required or invalid |
| FORBIDDEN | 403 | Role or permission denied |
| NOT_FOUND | 404 | Requested resource not found |
| CONFLICT | 409 | Duplicate data or state conflict |
| TOKEN_EXPIRED | 401 | JWT or activation token expired |
| INVALID_CREDENTIALS | 401 | Wrong username/password |
| ACCOUNT_PENDING | 403 | Account pending activation |
| INTERNAL_SERVER_ERROR | 500 | Unexpected server error |

## 2. Example Error Response

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "You do not have permission to perform this action"
  }
}
```
