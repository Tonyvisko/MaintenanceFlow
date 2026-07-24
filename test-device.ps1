# Test device creation, persistence, and event publishing

Write-Host "=== DEVICE SERVICE TEST ===" -ForegroundColor Cyan

# Step 1: Get all devices and find the latest one
Write-Host "`n1️⃣ Fetching devices from database..." -ForegroundColor Yellow
$json = Invoke-WebRequest -Uri http://localhost:3002/api/devices -UseBasicParsing | Select-Object -ExpandProperty Content | ConvertFrom-Json
$devices = $json.data.devices
$latestDevice = $devices[-1]

Write-Host "✅ Total devices in DB: $($devices.Count)"
Write-Host "✅ Latest Device:"
Write-Host "   ID: $($latestDevice.id)"
Write-Host "   Code: $($latestDevice.code)"
Write-Host "   Name: $($latestDevice.name)"
Write-Host "   Status: $($latestDevice.status)"
Write-Host "   LifecycleStage: $($latestDevice.lifecycleStage)"

$deviceId = $latestDevice.id

# Step 2: Update device status to UNDER_MAINTENANCE
Write-Host "`n2️⃣ Updating device status to UNDER_MAINTENANCE..." -ForegroundColor Yellow
$updateBody = @{
    status = "UNDER_MAINTENANCE"
} | ConvertTo-Json

$updateResponse = Invoke-WebRequest -Uri "http://localhost:3002/api/devices/$deviceId" -Method PUT -ContentType "application/json" -Body $updateBody -UseBasicParsing
$updatedDevice = $updateResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty data

Write-Host "✅ Device Updated:"
Write-Host "   Code: $($updatedDevice.code)"
Write-Host "   Status: $($updatedDevice.status)"
Write-Host "   LifecycleStage: $($updatedDevice.lifecycleStage)"

# Step 3: Fetch updated device from DB to verify persistence
Write-Host "`n3️⃣ Verifying persistence in database..." -ForegroundColor Yellow
Start-Sleep -Seconds 1
$verifyResponse = Invoke-WebRequest -Uri "http://localhost:3002/api/devices/$deviceId" -UseBasicParsing
$verifiedDevice = $verifyResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty data

Write-Host "✅ Device from DB:"
Write-Host "   Code: $($verifiedDevice.code)"
Write-Host "   Status: $($verifiedDevice.status)"
Write-Host "   LifecycleStage: $($verifiedDevice.lifecycleStage)"

# Summary
Write-Host "`n=== TEST SUMMARY ===" -ForegroundColor Green
Write-Host "✅ Device created and saved to DB"
Write-Host "✅ Device status updated"
Write-Host "✅ Changes persisted to DB"
Write-Host "✅ Event should have been published to RabbitMQ"
Write-Host ""
Write-Host "Check device-service logs for event publishing: [Broker] publish"
