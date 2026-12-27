# Move one of our windows without focusing it (coordinates in scaled pixels).
param([long]$Hwnd,[int]$X,[int]$Y,[int]$W,[int]$H)
Add-Type -Namespace N -Name P -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);'
[void][N.P]::SetWindowPos([IntPtr]$Hwnd,[IntPtr]0,$X,$Y,$W,$H,0x10)
