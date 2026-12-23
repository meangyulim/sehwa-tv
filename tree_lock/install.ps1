$ErrorActionPreference = "Stop"
$exe = "$env:LOCALAPPDATA\TreeLock.exe"
$ps1 = "$env:LOCALAPPDATA\TreeLock.ps1"
$desktop = [Environment]::GetFolderPath('Desktop')
$old = "$([Environment]::GetFolderPath('Programs'))\Tree Lock.lnk"
if (Test-Path -LiteralPath $old) { Remove-Item -LiteralPath $old }

$s = (New-Object -ComObject WScript.Shell).CreateShortcut("$desktop\Tree Lock.lnk")
try {
  # 빠른 버전: 이 PC에서 작은 실행 파일로 만듭니다.
  if (Test-Path -LiteralPath $exe) { Remove-Item -LiteralPath $exe }
  $code = [IO.File]::ReadAllText((Join-Path $PSScriptRoot "TreeLock.cs"))
  Add-Type -TypeDefinition $code -ReferencedAssemblies System, System.Windows.Forms -OutputAssembly $exe -OutputType WindowsApplication
  $s.TargetPath = $exe
  $s.Arguments = ""
  $s.WindowStyle = 1
  $kind = "빠른 버전"
} catch {
  # 실행 파일을 만들 수 없으면 기존 스크립트 방식으로 설치합니다.
  Write-Host $_.Exception.Message
  Copy-Item -LiteralPath (Join-Path $PSScriptRoot "TreeLock.ps1") -Destination $ps1 -Force
  $s.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
  $s.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$ps1`""
  $s.WindowStyle = 7
  $kind = "기본 버전"
}
$s.Hotkey = "CTRL+ALT+L"
$s.Save()
Write-Host "설치 완료 ($kind): 바탕 화면의 Tree Lock 또는 Ctrl + Alt + L"
