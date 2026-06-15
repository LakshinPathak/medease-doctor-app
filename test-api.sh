#!/bin/bash
# Comprehensive Backend API Test Suite for Doctor App
# Tests every single API endpoint with proper request/response validation

BASE="http://localhost:3000"
PASS=0
FAIL=0
ERRORS=""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

test_endpoint() {
  local method="$1"
  local url="$2"
  local data="$3"
  local expected_status="$4"
  local description="$5"
  
  if [ -n "$data" ]; then
    response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE$url" \
      -H "Content-Type: application/json" \
      -d "$data" 2>/dev/null)
  else
    response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE$url" 2>/dev/null)
  fi
  
  status_code=$(echo "$response" | tail -1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$status_code" = "$expected_status" ]; then
    echo -e "${GREEN}[PASS]${NC} $description (HTTP $status_code)"
    PASS=$((PASS + 1))
  else
    echo -e "${RED}[FAIL]${NC} $description - Expected $expected_status, got $status_code"
    echo "  Body: $(echo "$body" | head -c 200)"
    FAIL=$((FAIL + 1))
    ERRORS="$ERRORS\n- $description (expected $expected_status, got $status_code)"
  fi
}

echo "============================================="
echo "  Doctor App - Backend API Test Suite"
echo "  $(date)"
echo "============================================="
echo ""

# ── 1. Auth: Patient Registration ──
echo -e "${YELLOW}=== Auth: Registration ===${NC}"
RANDOM_USER="testuser_$(date +%s)"
test_endpoint "POST" "/api/auth/register" \
  "{\"username\":\"$RANDOM_USER\",\"email\":\"${RANDOM_USER}@test.com\",\"password\":\"test123\"}" \
  "200" "Patient registration with valid data"

test_endpoint "POST" "/api/auth/register" \
  "{\"username\":\"$RANDOM_USER\",\"email\":\"${RANDOM_USER}@test.com\",\"password\":\"test123\"}" \
  "400" "Patient registration with duplicate username"

test_endpoint "POST" "/api/auth/register" \
  "{\"username\":\"\",\"email\":\"\",\"password\":\"\"}" \
  "400" "Patient registration with empty fields"

# ── 2. Auth: Doctor Registration ──
echo ""
echo -e "${YELLOW}=== Auth: Doctor Registration ===${NC}"
RANDOM_DOC="testdoc_$(date +%s)"
test_endpoint "POST" "/api/auth/doctor-register" \
  "{\"username\":\"$RANDOM_DOC\",\"email\":\"${RANDOM_DOC}@test.com\",\"password\":\"test123\",\"Dr_type\":\"Cardiologist\"}" \
  "200" "Doctor registration with valid data"

test_endpoint "POST" "/api/auth/doctor-register" \
  "{\"username\":\"$RANDOM_DOC\",\"email\":\"${RANDOM_DOC}@test.com\",\"password\":\"test123\",\"Dr_type\":\"Cardiologist\"}" \
  "400" "Doctor registration with duplicate username"

# ── 3. Auth: Admin Registration ──
echo ""
echo -e "${YELLOW}=== Auth: Admin Registration ===${NC}"
RANDOM_ADMIN="testadmin_$(date +%s)"
test_endpoint "POST" "/api/auth/admin-register" \
  "{\"username\":\"$RANDOM_ADMIN\",\"email\":\"${RANDOM_ADMIN}@test.com\",\"password\":\"test123\"}" \
  "200" "Admin registration with valid data"

# ── 4. Doctors: List ──
echo ""
echo -e "${YELLOW}=== Doctors API ===${NC}"
test_endpoint "GET" "/api/doctors" "" "200" "GET /api/doctors - list all doctors"

test_endpoint "GET" "/api/doctors?specialization=Cardiologist" "" "200" "GET /api/doctors?specialization - filter"

# ── 5. Doctors: Profile ──
test_endpoint "GET" "/api/doctors/profile?username=dr_sharma" "" "200" "GET /api/doctors/profile - specific doctor"

# ── 6. Doctors: [username] ──
test_endpoint "GET" "/api/doctors/dr_sharma" "" "200" "GET /api/doctors/dr_sharma - doctor by username"

test_endpoint "GET" "/api/doctors/nonexistent_doctor_xyz" "" "404" "GET /api/doctors/nonexistent - should 404"

# ── 7. Appointments: CRUD ──
echo ""
echo -e "${YELLOW}=== Appointments API ===${NC}"
test_endpoint "GET" "/api/appointments?doctor=dr_sharma" "" "200" "GET /api/appointments - list doctor slots"

# Create a test slot
SLOT_DATE=$(date -d "+7 days" +%Y-%m-%d 2>/dev/null || date -v+7d +%Y-%m-%d 2>/dev/null || echo "2026-07-01")
test_endpoint "POST" "/api/appointments" \
  "{\"Appointment_Date\":\"$SLOT_DATE\",\"Appointment_Day\":\"Monday\",\"availableTime\":\"10:00 AM - 10:30 AM\",\"loggedInUser\":\"$RANDOM_DOC\"}" \
  "201" "POST /api/appointments - create slot"

# ── 8. Bookings: CRUD ──
echo ""
echo -e "${YELLOW}=== Bookings API ===${NC}"
test_endpoint "GET" "/api/bookings?patient=$RANDOM_USER" "" "200" "GET /api/bookings - patient bookings"

test_endpoint "GET" "/api/bookings?doctor=$RANDOM_DOC" "" "200" "GET /api/bookings - doctor bookings"

# ── 9. Prescriptions ──
echo ""
echo -e "${YELLOW}=== Prescriptions API ===${NC}"
test_endpoint "GET" "/api/prescriptions?patient=$RANDOM_USER" "" "200" "GET /api/prescriptions - patient prescriptions"

# ── 10. Reviews ──
echo ""
echo -e "${YELLOW}=== Reviews API ===${NC}"
test_endpoint "GET" "/api/reviews?doctor=$RANDOM_DOC" "" "200" "GET /api/reviews - doctor reviews"

# ── 11. Reviews: Check ──
test_endpoint "GET" "/api/reviews/check?patient=$RANDOM_USER&doctor=$RANDOM_DOC" "" "200" "GET /api/reviews/check - review check"

# ── 12. Notifications ──
echo ""
echo -e "${YELLOW}=== Notifications API ===${NC}"
test_endpoint "GET" "/api/notifications?username=$RANDOM_USER" "" "200" "GET /api/notifications - user notifications"

# ── 13. Analytics ──
echo ""
echo -e "${YELLOW}=== Analytics API ===${NC}"
test_endpoint "GET" "/api/analytics?doctor=dr_sharma" "" "200" "GET /api/analytics - doctor analytics"

# ── 14. Admin Analytics ──
test_endpoint "GET" "/api/analytics/admin" "" "200" "GET /api/analytics/admin - admin analytics"

# ── 15. Admin Users ──
echo ""
echo -e "${YELLOW}=== Admin API ===${NC}"
test_endpoint "GET" "/api/admin/users" "" "200" "GET /api/admin/users - list all users"

# ── 16. Settings ──
echo ""
echo -e "${YELLOW}=== Settings API ===${NC}"
test_endpoint "GET" "/api/settings?username=$RANDOM_USER" "" "200" "GET /api/settings - user settings"

# ── 17. Payment ──
echo ""
echo -e "${YELLOW}=== Payment API ===${NC}"
test_endpoint "POST" "/api/payment/create-order" \
  "{\"amount\":500}" \
  "200" "POST /api/payment/create-order - create Razorpay order"

# ── Cleanup: Delete test users ──
echo ""
echo -e "${YELLOW}=== Cleanup ===${NC}"
test_endpoint "DELETE" "/api/admin/users" \
  "{\"username\":\"$RANDOM_USER\"}" \
  "200" "DELETE test patient user"

test_endpoint "DELETE" "/api/admin/users" \
  "{\"username\":\"$RANDOM_DOC\"}" \
  "200" "DELETE test doctor user"

test_endpoint "DELETE" "/api/admin/users" \
  "{\"username\":\"$RANDOM_ADMIN\"}" \
  "200" "DELETE test admin user"

# ── Summary ──
echo ""
echo "============================================="
echo "  TEST RESULTS"
echo "============================================="
echo -e "  ${GREEN}PASSED: $PASS${NC}"
echo -e "  ${RED}FAILED: $FAIL${NC}"
echo "  TOTAL: $((PASS + FAIL))"
echo ""
if [ $FAIL -gt 0 ]; then
  echo -e "${RED}FAILURES:${NC}"
  echo -e "$ERRORS"
fi
echo "============================================="
