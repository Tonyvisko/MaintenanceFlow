#!/bin/bash

# MaintenanceFlow System Test Script
# This script tests all services and endpoints

set -e

GATEWAY_URL="http://localhost:3000"
TOKEN=""
ADMIN_EMAIL="admin@maintenanceflow.com"
ADMIN_PASSWORD="admin123"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}========================================${NC}"
echo -e "${YELLOW}MaintenanceFlow System Test Suite${NC}"
echo -e "${YELLOW}========================================${NC}\n"

# Function to make API request
api_request() {
  local method=$1
  local endpoint=$2
  local data=$3
  local auth_header=""
  
  if [ ! -z "$TOKEN" ]; then
    auth_header="-H \"Authorization: Bearer $TOKEN\""
  fi
  
  echo -e "${YELLOW}[TEST]${NC} $method $endpoint"
  
  if [ ! -z "$data" ]; then
    curl -s -X $method "$GATEWAY_URL$endpoint" \
      -H "Content-Type: application/json" \
      $auth_header \
      -d "$data"
  else
    curl -s -X $method "$GATEWAY_URL$endpoint" \
      -H "Content-Type: application/json" \
      $auth_header
  fi
}

# Test 1: Gateway Health Check
echo -e "${YELLOW}Test 1: Gateway Health Check${NC}"
response=$(api_request GET "/health")
if echo "$response" | grep -q "healthy"; then
  echo -e "${GREEN}✓ Gateway is healthy${NC}\n"
else
  echo -e "${RED}✗ Gateway health check failed${NC}\n"
  exit 1
fi

# Test 2: Service Status
echo -e "${YELLOW}Test 2: Service Status${NC}"
response=$(api_request GET "/status")
if echo "$response" | grep -q "USER_SERVICE"; then
  echo -e "${GREEN}✓ Service registry is accessible${NC}\n"
else
  echo -e "${RED}✗ Service status check failed${NC}\n"
  exit 1
fi

# Test 3: User Login
echo -e "${YELLOW}Test 3: User Login${NC}"
login_data="{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}"
response=$(api_request POST "/api/auth/login" "$login_data")

if echo "$response" | grep -q "token"; then
  TOKEN=$(echo "$response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
  echo -e "${GREEN}✓ Login successful${NC}"
  echo -e "${GREEN}✓ JWT Token obtained${NC}\n"
else
  echo -e "${RED}✗ Login failed${NC}\n"
  echo "Response: $response"
  exit 1
fi

# Test 4: Get User Profile
echo -e "${YELLOW}Test 4: Get User Profile${NC}"
response=$(api_request GET "/api/auth/profile")
if echo "$response" | grep -q "admin@maintenanceflow.com"; then
  echo -e "${GREEN}✓ User profile retrieved${NC}\n"
else
  echo -e "${RED}✗ Profile retrieval failed${NC}\n"
  exit 1
fi

# Test 5: Create Device
echo -e "${YELLOW}Test 5: Create Device${NC}"
device_data='{
  "code": "DEV-001",
  "name": "Test Computer",
  "category": "COMPUTER",
  "model": "Dell XPS 13"
}'
response=$(api_request POST "/api/devices" "$device_data")
if echo "$response" | grep -q "DEV-001"; then
  DEVICE_ID=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
  echo -e "${GREEN}✓ Device created: $DEVICE_ID${NC}\n"
else
  echo -e "${RED}✗ Device creation failed${NC}\n"
  exit 1
fi

# Test 6: List Devices
echo -e "${YELLOW}Test 6: List Devices${NC}"
response=$(api_request GET "/api/devices")
if echo "$response" | grep -q "DEV-001"; then
  echo -e "${GREEN}✓ Devices list retrieved${NC}\n"
else
  echo -e "${RED}✗ Device list retrieval failed${NC}\n"
  exit 1
fi

# Test 7: Create Maintenance Request
echo -e "${YELLOW}Test 7: Create Maintenance Request${NC}"
maint_data="{
  \"deviceId\": \"$DEVICE_ID\",
  \"requestType\": \"REPAIR\",
  \"description\": \"Test maintenance request\",
  \"priority\": \"MEDIUM\"
}"
response=$(api_request POST "/api/maintenance" "$maint_data")
if echo "$response" | grep -q "PENDING"; then
  MAINT_ID=$(echo "$response" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)
  echo -e "${GREEN}✓ Maintenance request created: $MAINT_ID${NC}\n"
else
  echo -e "${RED}✗ Maintenance request creation failed${NC}\n"
  exit 1
fi

# Test 8: Create Inventory Item
echo -e "${YELLOW}Test 8: Create Inventory Item${NC}"
inventory_data='{
  "code": "INV-001",
  "name": "RAM 16GB DDR4",
  "category": "HARDWARE",
  "quantity": 10,
  "minThreshold": 5,
  "maxThreshold": 20,
  "unit": "PIECE"
}'
response=$(api_request POST "/api/inventory" "$inventory_data")
if echo "$response" | grep -q "INV-001"; then
  echo -e "${GREEN}✓ Inventory item created${NC}\n"
else
  echo -e "${RED}✗ Inventory creation failed${NC}\n"
  exit 1
fi

# Test 9: Get Notifications
echo -e "${YELLOW}Test 9: Get Notifications${NC}"
response=$(api_request GET "/api/notifications")
if echo "$response" | grep -q "success"; then
  echo -e "${GREEN}✓ Notifications endpoint accessible${NC}\n"
else
  echo -e "${RED}✗ Notifications retrieval failed${NC}\n"
  exit 1
fi

# Test 10: Get Reports (Device Status)
echo -e "${YELLOW}Test 10: Get Device Status Report${NC}"
response=$(api_request GET "/api/reports/devices")
if echo "$response" | grep -q "Device Status Report"; then
  echo -e "${GREEN}✓ Report retrieved successfully${NC}\n"
else
  echo -e "${RED}✗ Report retrieval failed${NC}\n"
  exit 1
fi

# Test 11: AI Consultation
echo -e "${YELLOW}Test 11: AI Consultation Request${NC}"
ai_data="{
  \"deviceId\": \"$DEVICE_ID\",
  \"issue\": \"Device not booting\"
}"
response=$(api_request POST "/api/ai/consult" "$ai_data")
if echo "$response" | grep -q "success"; then
  echo -e "${GREEN}✓ AI consultation accessible${NC}\n"
else
  echo -e "${RED}✗ AI consultation failed${NC}\n"
  exit 1
fi

# Test 12: User Logout
echo -e "${YELLOW}Test 12: User Logout${NC}"
response=$(api_request POST "/api/auth/logout")
if echo "$response" | grep -q "successfully"; then
  echo -e "${GREEN}✓ Logout successful${NC}\n"
else
  echo -e "${RED}✗ Logout failed${NC}\n"
  exit 1
fi

# Summary
echo -e "${YELLOW}========================================${NC}"
echo -e "${GREEN}✓ All tests passed successfully!${NC}"
echo -e "${YELLOW}========================================${NC}\n"

echo -e "${GREEN}System Summary:${NC}"
echo "  Gateway: $GATEWAY_URL"
echo "  Admin Email: $ADMIN_EMAIL"
echo "  Test Device: $DEVICE_ID"
echo "  Test Maintenance Request: $MAINT_ID"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "  1. Review documentation in README.md"
echo "  2. Check DEPLOYMENT.md for setup instructions"
echo "  3. See DAY_18_COMPLETION.md for architecture details"
echo "  4. Start implementing Day 19 features"
echo ""
