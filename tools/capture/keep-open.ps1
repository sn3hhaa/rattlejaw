# While recording, put any of OUR minimised windows back behind the others. Never touches other windows.
Add-Type -TypeDefinition @'
using System; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Text;
public static class K {
  delegate bool CB(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(CB c, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr h, int c);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  public static List<string> Fix(HashSet<uint> pids) {
    var done = new List<string>();
    EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p);
      if (pids.Contains(p) && IsWindowVisible(h) && IsIconic(h)) {
        var s = new StringBuilder(200); GetWindowText(h, s, 200);
        ShowWindowAsync(h, 4); System.Threading.Thread.Sleep(150); SetWindowPos(h, (IntPtr)1, 0, 0, 0, 0, 0x4013); done.Add(s.ToString()); }
      return true; }, IntPtr.Zero);
    return done;
  }
}
'@
$stop = Join-Path $PSScriptRoot '..\..\recording\STOP'
$n = 0
while (-not (Test-Path $stop)) {
  if ($n++ % 5 -eq 0) {
    $ids = New-Object 'System.Collections.Generic.HashSet[uint32]'
    Get-CimInstance Win32_Process | Where-Object {
      ($_.Name -eq 'chrome.exe' -and $_.CommandLine -match 'neon-(panel2?|game)-' -and $_.CommandLine -notmatch '--type=') -or
      ($_.Name -eq 'blender.exe' -and $_.CommandLine -match 'tools[/\\]capture[/\\]blender_live\.py') } | ForEach-Object { [void]$ids.Add($_.ProcessId) }
  }
  foreach ($w in [K]::Fix($ids)) { "$(Get-Date -Format T) restored: $w" }
  Start-Sleep 3
}
