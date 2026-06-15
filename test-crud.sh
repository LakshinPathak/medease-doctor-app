#!/bin/bash
# =============================================================
# CRUD Operations Test Script for Doctor App (Next.js + MongoDB)
# Tests all API endpoints from the frontend perspective
# =============================================================

BASE="http://localhost:3000"
PASS=0
FAIL=0
RESULTS=""
TEST_USER="crudtest_$(date +%s)"
TEST_EMAIL="${TEST_USER}@test.com"
TEST_PASS="test123"
CSRF_TOKEN=""
SESSION_COOKIE=""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No color

log_result() {
  local status=$1
  local test_name=$2
  local details=$3
  if [ "$status" = "PASS" ]; then
    PASS=$((PASS + 1))
    echo -e "${GREEN}✅ PASS${NC} - $test_name"
  else
    FAIL=$((FAIL + 1))
    echo -e "${RED}❌ FAIL${NC} - $test_name"
    echo -e "   ${RED}Details: $details${NC}"
  fi
}

echo -e "\n${CYAN}============================================${NC}"
echo -e "${CYAN}  Doctor App - CRUD Operations Test Suite    ${NC}"
echo -e "${CYAN}============================================${NC}\n"

# ============================
# 1. PATIENT REGISTRATION (CREATE - User)
# ============================
echo -e "${YELLOW}[1/18] Testing Patient Registration (CREATE User)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"${TEST_USER}\",\"email\":\"${TEST_EMAIL}\",\"password\":\"${TEST_PASS}\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if echo "$BODY" | grep -q '"success":true'; then
  log_result "PASS" "Patient Registration" ""
else
  log_result "FAIL" "Patient Registration" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 2. DUPLICATE REGISTRATION (Validation)
# ============================
echo -e "${YELLOW}[2/18] Testing Duplicate Registration Guard${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"${TEST_USER}\",\"email\":\"${TEST_EMAIL}\",\"password\":\"${TEST_PASS}\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "409" ]; then
  log_result "PASS" "Duplicate Registration Rejected (409)" ""
else
  log_result "FAIL" "Duplicate Registration Rejected" "Expected 409, got $HTTP_CODE - $BODY"
fi

# ============================
# 3. DOCTOR REGISTRATION (CREATE - Doctor User)
# ============================
DOCTOR_USER="cruddr_$(date +%s)"
DOCTOR_EMAIL="${DOCTOR_USER}@test.com"
echo -e "${YELLOW}[3/18] Testing Doctor Registration (CREATE Doctor User)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE}/api/auth/doctor-register" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"${DOCTOR_USER}\",\"email\":\"${DOCTOR_EMAIL}\",\"password\":\"${TEST_PASS}\",\"Dr_type\":\"Cardiologist\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if echo "$BODY" | grep -q '"success":true'; then
  log_result "PASS" "Doctor Registration" ""
else
  log_result "FAIL" "Doctor Registration" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 4. LOGIN / AUTHENTICATION (NextAuth CSRF + Credentials)
# ============================
echo -e "${YELLOW}[4/18] Testing Login (NextAuth Credentials)${NC}"

# Step 1: Get CSRF token
CSRF_RESPONSE=$(curl -s -c /tmp/test_cookies.txt -b /tmp/test_cookies.txt "${BASE}/api/auth/csrf")
CSRF_TOKEN=$(echo "$CSRF_RESPONSE" | grep -o '"csrfToken":"[^"]*"' | cut -d'"' -f4)

if [ -z "$CSRF_TOKEN" ]; then
  log_result "FAIL" "Login (CSRF Fetch)" "Could not get CSRF token"
else
  # Step 2: Login with credentials
  LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -c /tmp/test_cookies.txt -b /tmp/test_cookies.txt \
    -X POST "${BASE}/api/auth/callback/credentials" \
    -H "Content-Type: application/x-www-form-urlencoded" \
    -d "username=${TEST_USER}&password=${TEST_PASS}&csrfToken=${CSRF_TOKEN}" \
    -L --max-redirs 3)
  HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -1)
  
  # Step 3: Verify session
  SESSION_RESPONSE=$(curl -s -b /tmp/test_cookies.txt "${BASE}/api/auth/session")
  
  if echo "$SESSION_RESPONSE" | grep -q "${TEST_USER}"; then
    log_result "PASS" "Login (Patient Session Active)" ""
  else
    log_result "FAIL" "Login (Patient Session Active)" "Session: $SESSION_RESPONSE"
  fi
fi

# ============================
# 5. READ - Doctors List (Public)
# ============================
echo -e "${YELLOW}[5/18] Testing Read Doctors List (Public GET)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" "${BASE}/api/doctors?all=true")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ] && echo "$BODY" | grep -q '\['; then
  DOCTOR_COUNT=$(echo "$BODY" | grep -o '"username"' | wc -l)
  log_result "PASS" "Read Doctors List (${DOCTOR_COUNT} doctors found)" ""
else
  log_result "FAIL" "Read Doctors List" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 6. READ - Doctor Profile by Username (Public)
# ============================
echo -e "${YELLOW}[6/18] Testing Read Doctor Profile by Username${NC}"
# Get a real doctor username from the DB
FIRST_DOCTOR=$(echo "$BODY" | grep -o '"username":"[^"]*"' | head -1 | cut -d'"' -f4)
if [ -n "$FIRST_DOCTOR" ]; then
  RESPONSE=$(curl -s -w "\n%{http_code}" "${BASE}/api/doctors/${FIRST_DOCTOR}")
  HTTP_CODE=$(echo "$RESPONSE" | tail -1)
  BODY_PROFILE=$(echo "$RESPONSE" | sed '$d')
  
  if [ "$HTTP_CODE" = "200" ] && echo "$BODY_PROFILE" | grep -q "\"username\":\"${FIRST_DOCTOR}\""; then
    log_result "PASS" "Read Doctor Profile (${FIRST_DOCTOR})" ""
  else
    log_result "FAIL" "Read Doctor Profile" "HTTP $HTTP_CODE - $BODY_PROFILE"
  fi
else
  log_result "FAIL" "Read Doctor Profile" "No doctor found to test"
fi

# ============================
# 7. READ - Patient Bookings (Authenticated)
# ============================
echo -e "${YELLOW}[7/18] Testing Read Patient Bookings (Authenticated GET)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies.txt \
  "${BASE}/api/bookings?patient=${TEST_USER}")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
  log_result "PASS" "Read Patient Bookings" ""
else
  log_result "FAIL" "Read Patient Bookings" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 8. READ - Patient Analytics (Authenticated)
# ============================
echo -e "${YELLOW}[8/18] Testing Read Patient Analytics (Authenticated GET)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies.txt \
  "${BASE}/api/analytics?role=patient")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ] && echo "$BODY" | grep -q 'totalAppointments'; then
  log_result "PASS" "Read Patient Analytics" ""
else
  log_result "FAIL" "Read Patient Analytics" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 9. READ - Notifications (Authenticated)
# ============================
echo -e "${YELLOW}[9/18] Testing Read Notifications (Authenticated GET)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies.txt \
  "${BASE}/api/notifications?limit=5")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ] && echo "$BODY" | grep -q 'notifications'; then
  log_result "PASS" "Read Notifications" ""
else
  log_result "FAIL" "Read Notifications" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 10. READ - Reviews for a Doctor (Public)
# ============================
echo -e "${YELLOW}[10/18] Testing Read Reviews for Doctor (GET)${NC}"
if [ -n "$FIRST_DOCTOR" ]; then
  RESPONSE=$(curl -s -w "\n%{http_code}" "${BASE}/api/reviews?doctor=${FIRST_DOCTOR}")
  HTTP_CODE=$(echo "$RESPONSE" | tail -1)
  BODY=$(echo "$RESPONSE" | sed '$d')
  
  if [ "$HTTP_CODE" = "200" ] && echo "$BODY" | grep -q 'reviews'; then
    log_result "PASS" "Read Reviews for Doctor (${FIRST_DOCTOR})" ""
  else
    log_result "FAIL" "Read Reviews for Doctor" "HTTP $HTTP_CODE - $BODY"
  fi
else
  log_result "FAIL" "Read Reviews for Doctor" "No doctor available"
fi

# ============================
# 11. UPDATE - Settings (Authenticated POST)
# ============================
echo -e "${YELLOW}[11/18] Testing Update Settings (POST)${NC}"
NEW_EMAIL="${TEST_USER}_updated@test.com"
RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies.txt \
  -X POST "${BASE}/api/settings" \
  -H "Content-Type: application/json" \
  -d "{\"newEmail\":\"${NEW_EMAIL}\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if echo "$BODY" | grep -q '"success":true'; then
  log_result "PASS" "Update Settings (Email)" ""
else
  log_result "FAIL" "Update Settings" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 12. AUTH GUARD - Unauthenticated Access Blocked
# ============================
echo -e "${YELLOW}[12/18] Testing Auth Guard (Unauthenticated Access)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" "${BASE}/api/appointments")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "401" ]; then
  log_result "PASS" "Auth Guard (Appointments - 401)" ""
else
  log_result "FAIL" "Auth Guard" "Expected 401, got $HTTP_CODE"
fi

# ============================
# 13. Now login as DOCTOR to test doctor-specific CRUD
# ============================
echo -e "${YELLOW}[13/18] Testing Doctor Login + Appointment CREATE${NC}"

# Get new CSRF for doctor login
CSRF_RESPONSE2=$(curl -s -c /tmp/test_cookies_dr.txt -b /tmp/test_cookies_dr.txt "${BASE}/api/auth/csrf")
CSRF_TOKEN2=$(echo "$CSRF_RESPONSE2" | grep -o '"csrfToken":"[^"]*"' | cut -d'"' -f4)

# Login as doctor
curl -s -c /tmp/test_cookies_dr.txt -b /tmp/test_cookies_dr.txt \
  -X POST "${BASE}/api/auth/callback/credentials" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=${DOCTOR_USER}&password=${TEST_PASS}&csrfToken=${CSRF_TOKEN2}" \
  -L --max-redirs 3 -o /dev/null

# Verify doctor session
DR_SESSION=$(curl -s -b /tmp/test_cookies_dr.txt "${BASE}/api/auth/session")

if echo "$DR_SESSION" | grep -q "${DOCTOR_USER}"; then
  # CREATE appointment slot
  TOMORROW=$(date -d "+1 day" +%Y-%m-%d)
  RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies_dr.txt \
    -X POST "${BASE}/api/appointments" \
    -H "Content-Type: application/json" \
    -d "{\"Appointment_Date\":\"${TOMORROW}\",\"availableTime\":\"10:00 AM - 11:00 AM\"}")
  HTTP_CODE=$(echo "$RESPONSE" | tail -1)
  BODY=$(echo "$RESPONSE" | sed '$d')
  
  if echo "$BODY" | grep -q '"success":true'; then
    APPT_ID=$(echo "$BODY" | grep -o '"Appointment_id":"[^"]*"' | cut -d'"' -f4)
    log_result "PASS" "Doctor CREATE Appointment Slot (ID: ${APPT_ID:0:8}...)" ""
  else
    log_result "FAIL" "Doctor CREATE Appointment Slot" "HTTP $HTTP_CODE - $BODY"
  fi
else
  log_result "FAIL" "Doctor Login" "Session: $DR_SESSION"
fi

# ============================
# 14. READ - Doctor's own appointments
# ============================
echo -e "${YELLOW}[14/18] Testing Doctor READ Own Appointments${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies_dr.txt \
  "${BASE}/api/appointments")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "200" ]; then
  log_result "PASS" "Doctor READ Appointments" ""
else
  log_result "FAIL" "Doctor READ Appointments" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 15. UPDATE - Doctor appointment slot
# ============================
echo -e "${YELLOW}[15/18] Testing Doctor UPDATE Appointment Slot${NC}"
if [ -n "$APPT_ID" ]; then
  DAY_AFTER=$(date -d "+2 days" +%Y-%m-%d)
  RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies_dr.txt \
    -X PUT "${BASE}/api/appointments" \
    -H "Content-Type: application/json" \
    -d "{\"Appointment_id\":\"${APPT_ID}\",\"Appointment_Date\":\"${DAY_AFTER}\",\"availableTime\":\"2:00 PM - 3:00 PM\"}")
  HTTP_CODE=$(echo "$RESPONSE" | tail -1)
  BODY=$(echo "$RESPONSE" | sed '$d')
  
  if echo "$BODY" | grep -q '"success":true'; then
    log_result "PASS" "Doctor UPDATE Appointment Slot" ""
  else
    log_result "FAIL" "Doctor UPDATE Appointment Slot" "HTTP $HTTP_CODE - $BODY"
  fi
else
  log_result "FAIL" "Doctor UPDATE Appointment Slot" "No appointment ID from create step"
fi

# ============================
# 16. DELETE - Doctor appointment slot
# ============================
echo -e "${YELLOW}[16/18] Testing Doctor DELETE Appointment Slot${NC}"
if [ -n "$APPT_ID" ]; then
  RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies_dr.txt \
    -X DELETE "${BASE}/api/appointments" \
    -H "Content-Type: application/json" \
    -d "{\"Appointment_id\":\"${APPT_ID}\"}")
  HTTP_CODE=$(echo "$RESPONSE" | tail -1)
  BODY=$(echo "$RESPONSE" | sed '$d')
  
  if echo "$BODY" | grep -q '"success":true'; then
    log_result "PASS" "Doctor DELETE Appointment Slot" ""
  else
    log_result "FAIL" "Doctor DELETE Appointment Slot" "HTTP $HTTP_CODE - $BODY"
  fi
else
  log_result "FAIL" "Doctor DELETE Appointment Slot" "No appointment ID from create step"
fi

# ============================
# 17. ADMIN - Registration + User Management
# ============================
ADMIN_USER="crudadmin_$(date +%s)"
ADMIN_EMAIL="${ADMIN_USER}@test.com"
echo -e "${YELLOW}[17/18] Testing Admin Registration + User List${NC}"

# Register admin
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE}/api/auth/admin-register" \
  -H "Content-Type: application/json" \
  -H "Authorization: pathak" \
  -d "{\"username\":\"${ADMIN_USER}\",\"email\":\"${ADMIN_EMAIL}\",\"password\":\"${TEST_PASS}\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if echo "$BODY" | grep -q '"success":true'; then
  log_result "PASS" "Admin Registration" ""
  
  # Login as admin
  CSRF_RESPONSE3=$(curl -s -c /tmp/test_cookies_admin.txt -b /tmp/test_cookies_admin.txt "${BASE}/api/auth/csrf")
  CSRF_TOKEN3=$(echo "$CSRF_RESPONSE3" | grep -o '"csrfToken":"[^"]*"' | cut -d'"' -f4)
  
  curl -s -c /tmp/test_cookies_admin.txt -b /tmp/test_cookies_admin.txt \
    -X POST "${BASE}/api/auth/callback/credentials" \
    -H "Content-Type: application/x-www-form-urlencoded" \
    -d "username=${ADMIN_USER}&password=${TEST_PASS}&csrfToken=${CSRF_TOKEN3}" \
    -L --max-redirs 3 -o /dev/null

  # Admin: List all users (READ)
  RESPONSE=$(curl -s -w "\n%{http_code}" -b /tmp/test_cookies_admin.txt \
    "${BASE}/api/admin/users")
  HTTP_CODE=$(echo "$RESPONSE" | tail -1)
  BODY=$(echo "$RESPONSE" | sed '$d')
  
  if [ "$HTTP_CODE" = "200" ] && echo "$BODY" | grep -q '\['; then
    USER_COUNT=$(echo "$BODY" | grep -o '"username"' | wc -l)
    echo -e "   ${CYAN}Admin can see ${USER_COUNT} users${NC}"
  fi
else
  log_result "FAIL" "Admin Registration" "HTTP $HTTP_CODE - $BODY"
fi

# ============================
# 18. VALIDATION - Missing Fields
# ============================
echo -e "${YELLOW}[18/18] Testing Validation (Missing Fields)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE}/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"username":"","email":"","password":""}')
HTTP_CODE=$(echo "$RESPONSE" | tail -1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" = "400" ]; then
  log_result "PASS" "Validation (Missing Fields - 400)" ""
else
  log_result "FAIL" "Validation (Missing Fields)" "Expected 400, got $HTTP_CODE - $BODY"
fi

# ============================
# CLEANUP: Delete test users from MongoDB
# ============================
echo -e "\n${CYAN}--- Cleaning up test data ---${NC}"

# Admin delete test patient
if [ -f /tmp/test_cookies_admin.txt ]; then
  curl -s -b /tmp/test_cookies_admin.txt \
    -X DELETE "${BASE}/api/admin/users" \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"${TEST_USER}\"}" -o /dev/null
  echo -e "   Deleted test patient: ${TEST_USER}"
  
  curl -s -b /tmp/test_cookies_admin.txt \
    -X DELETE "${BASE}/api/admin/users" \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"${DOCTOR_USER}\"}" -o /dev/null
  echo -e "   Deleted test doctor: ${DOCTOR_USER}"
  
  curl -s -b /tmp/test_cookies_admin.txt \
    -X DELETE "${BASE}/api/admin/users" \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"${ADMIN_USER}\"}" -o /dev/null
  echo -e "   Deleted test admin: ${ADMIN_USER}"
fi

# Remove temp cookie files
rm -f /tmp/test_cookies.txt /tmp/test_cookies_dr.txt /tmp/test_cookies_admin.txt

# ============================
# SUMMARY
# ============================
echo -e "\n${CYAN}============================================${NC}"
echo -e "${CYAN}          TEST RESULTS SUMMARY               ${NC}"
echo -e "${CYAN}============================================${NC}"
TOTAL=$((PASS + FAIL))
echo -e "  Total:  ${TOTAL}"
echo -e "  ${GREEN}Passed: ${PASS}${NC}"
echo -e "  ${RED}Failed: ${FAIL}${NC}"
echo -e "${CYAN}============================================${NC}"

if [ "$FAIL" -eq 0 ]; then
  echo -e "\n${GREEN}🎉 ALL CRUD OPERATIONS ARE WORKING!${NC}\n"
else
  echo -e "\n${RED}⚠️  ${FAIL} test(s) failed. Review above for details.${NC}\n"
fi
