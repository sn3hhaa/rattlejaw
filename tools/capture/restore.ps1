# If one of our recorded windows is minimised, put it back behind all other windows, without focus.
param([Parameter(Mandatory)][long]$Hwnd)
Add-Type -Namespace N -Name W -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
[DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
'@
$h = [IntPtr]$Hwnd
if ([N.W]::IsIconic($h)) {
  [void][N.W]::ShowWindow($h, 4)                          # restore without activating
  [void][N.W]::SetWindowPos($h, [IntPtr]1, 0, 0, 0, 0, 0x13) # send to the bottom
  'restored'
}
