# Check if MongoDB is running on Windows
# If not installed or not running, provide instructions

$mongoPort = 27017
$mongoHost = "localhost"

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "MongoDB Service Checker" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Test if MongoDB is accessible
try {
    $socket = New-Object System.Net.Sockets.TcpClient
    $result = $socket.BeginConnect($mongoHost, $mongoPort, $null, $null)
    $socket.EndConnect($result)
    $socket.Close()

    Write-Host "✅ MongoDB is running on $($mongoHost):$($mongoPort)" -ForegroundColor Green
    Write-Host ""
    exit 0
}
catch {
    Write-Host "❌ MongoDB is NOT running on $($mongoHost):$($mongoPort)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Attempting to start MongoDB service..." -ForegroundColor Yellow
    Write-Host ""
}

# Try to start MongoDB service
$mongoService = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue

if ($mongoService) {
    if ($mongoService.Status -eq "Running") {
        Write-Host "✅ MongoDB service is already running" -ForegroundColor Green
    } else {
        Write-Host "Starting MongoDB service..." -ForegroundColor Yellow
        try {
            Start-Service -Name "MongoDB" -ErrorAction Stop
            Start-Sleep -Seconds 3

            # Verify it started
            $mongoService.Refresh()
            if ($mongoService.Status -eq "Running") {
                Write-Host "✅ MongoDB service started successfully!" -ForegroundColor Green
                Write-Host ""
                exit 0
            } else {
                throw "MongoDB service did not start properly"
            }
        }
        catch {
            Write-Host "❌ Failed to start MongoDB service: $_" -ForegroundColor Red
            Write-Host ""
            Write-Host "Manual Solutions:" -ForegroundColor Yellow
            Write-Host "1. Windows Services (services.msc):"
            Write-Host "   - Press Win+R, type: services.msc"
            Write-Host "   - Find 'MongoDB'"
            Write-Host "   - Right-click → Start"
            Write-Host ""
            Write-Host "2. Command Line (as Administrator):"
            Write-Host "   net start MongoDB"
            Write-Host ""
            Write-Host "3. Start mongod directly:"
            Write-Host "   mongod"
            Write-Host ""
            exit 1
        }
    }
} else {
    Write-Host "❌ MongoDB service not found (not installed)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Installation Instructions:" -ForegroundColor Yellow
    Write-Host "1. Download MongoDB Community:"
    Write-Host "   https://www.mongodb.com/try/download/community"
    Write-Host ""
    Write-Host "2. Run the installer"
    Write-Host ""
    Write-Host "3. During installation:"
    Write-Host "   ✓ Install MongoDB Community Server"
    Write-Host "   ✓ Install MongoDB Compass (recommended)"
    Write-Host "   ✓ Configure MongoDB as a Service"
    Write-Host ""
    Write-Host "4. After installation, run this script again"
    Write-Host ""
    exit 1
}

Write-Host ""
