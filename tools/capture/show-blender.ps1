# Bring both recorded Blender windows to the front, side by side: city left, dinosaur right.
Add-Type -Namespace N -Name S -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h, int c);
[DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
[DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r);
public struct R { public int L, T, Ri, B; }
'@
Add-Type -AssemblyName System.Windows.Forms
$a = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea; $half = [int]($a.Width / 2); $i = 0
foreach ($b in '.bridge-city', '.bridge') {
  $file = Join-Path $PSScriptRoot "..\..\blender\$b\alive"
  if (-not (Test-Path $file)) { $i++; continue }
  $h = (Get-Process -Id ([int](Get-Content $file).Split(' ')[0]) -ErrorAction SilentlyContinue).MainWindowHandle
  if ($h) {
    [void][N.S]::ShowWindowAsync($h, 4)
    foreach ($z in -1, -2) { [void][N.S]::SetWindowPos($h, [IntPtr]$z, $a.X + $i * $half, $a.Y, $half, $a.Height, 0x10) } # raise, but do not pin on top
    $r = New-Object N.S+R; [void][N.S]::GetWindowRect($h, [ref]$r); "$b at $($r.L),$($r.T) to $($r.Ri),$($r.B)"
  }
  $i++
}
