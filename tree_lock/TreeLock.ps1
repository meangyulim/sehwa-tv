# Windows 화면보호기를 바로 띄우고, 끝나면 PC를 잠급니다.
Add-Type -AssemblyName System.Windows.Forms
Add-Type -Name U -Namespace TreeLock -MemberDefinition '
[DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
[DllImport("user32.dll")] public static extern bool SystemParametersInfo(uint a, uint b, ref bool v, uint f);
[DllImport("user32.dll")] public static extern bool LockWorkStation();'
function Test-Saver { $v = $false; [void][TreeLock.U]::SystemParametersInfo(0x72, 0, [ref]$v, 0); $v }
$scr = (Get-ItemProperty "HKCU:\Control Panel\Desktop")."SCRNSAVE.EXE"
if (-not $scr) {
  [void][System.Windows.Forms.MessageBox]::Show("Windows 화면보호기가 선택되어 있지 않습니다. 화면보호기 설정에서 Wallpaper Engine을 먼저 선택하세요.", "Tree Lock")
  exit
}
Start-Sleep -Milliseconds 700
$form = New-Object System.Windows.Forms.Form
[void][TreeLock.U]::SendMessage($form.Handle, 0x0112, [IntPtr]0xF140, [IntPtr]::Zero)
for ($i = 0; $i -lt 20 -and -not (Test-Saver); $i++) { Start-Sleep -Milliseconds 200 }
if (Test-Saver) { while (Test-Saver) { Start-Sleep -Milliseconds 300 } }
else { Start-Process $scr -ArgumentList "/s" -Wait }
[void][TreeLock.U]::LockWorkStation()
