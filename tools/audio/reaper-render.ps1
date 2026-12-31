param(
    [Parameter(Mandatory = $true)][string]$Project,
    [Parameter(Mandatory = $true)][string]$CfgFile,
    [int]$TimeoutSec = 180,
    [string]$Reaper = "C:\Program Files\REAPER (x64)\reaper.exe"
)

$ErrorActionPreference = "Stop"

if (-not ("WobParkHiddenRender" -as [type])) {
    Add-Type -TypeDefinition @"
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;

public static class WobParkHiddenRender {
    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    static extern IntPtr CreateDesktop(string name, IntPtr device, IntPtr devmode, int flags, uint access, IntPtr sa);
    [DllImport("user32.dll")]
    static extern bool CloseDesktop(IntPtr h);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    struct STARTUPINFO {
        public int cb; public string lpReserved; public string lpDesktop; public string lpTitle;
        public int dwX, dwY, dwXSize, dwYSize, dwXCountChars, dwYCountChars, dwFillAttribute, dwFlags;
        public short wShowWindow, cbReserved2;
        public IntPtr lpReserved2, hStdInput, hStdOutput, hStdError;
    }

    [StructLayout(LayoutKind.Sequential)]
    struct PROCESS_INFORMATION { public IntPtr hProcess, hThread; public int dwProcessId, dwThreadId; }

    [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    static extern bool CreateProcess(string app, string cmd, IntPtr pa, IntPtr ta, bool inherit, uint flags, IntPtr env, string cwd, ref STARTUPINFO si, out PROCESS_INFORMATION pi);
    [DllImport("kernel32.dll")]
    static extern uint WaitForSingleObject(IntPtr h, uint ms);
    [DllImport("kernel32.dll")]
    static extern bool GetExitCodeProcess(IntPtr h, out uint code);
    [DllImport("kernel32.dll")]
    static extern bool TerminateProcess(IntPtr h, uint code);
    [DllImport("kernel32.dll")]
    static extern bool CloseHandle(IntPtr h);

    public static int Run(string app, string cmd, uint timeoutMs) {
        const string name = "claude_wob_park_render";
        IntPtr desk = CreateDesktop(name, IntPtr.Zero, IntPtr.Zero, 0, 0x10000000, IntPtr.Zero);
        if (desk == IntPtr.Zero) throw new Win32Exception();
        try {
            STARTUPINFO si = new STARTUPINFO();
            si.cb = Marshal.SizeOf(si);
            si.lpDesktop = name;
            PROCESS_INFORMATION pi;
            if (!CreateProcess(app, cmd, IntPtr.Zero, IntPtr.Zero, false, 0, IntPtr.Zero, null, ref si, out pi))
                throw new Win32Exception();
            try {
                if (WaitForSingleObject(pi.hProcess, timeoutMs) != 0) {
                    TerminateProcess(pi.hProcess, 1);
                    WaitForSingleObject(pi.hProcess, 10000);
                    return -1;
                }
                uint code;
                GetExitCodeProcess(pi.hProcess, out code);
                return (int)code;
            } finally {
                CloseHandle(pi.hThread);
                CloseHandle(pi.hProcess);
            }
        } finally {
            CloseDesktop(desk);
        }
    }
}
"@
}

function Stop-Refusing([string]$why) {
    Write-Error "refusing to start REAPER: $why"
    exit 2
}

$silentOuts = @(
    "waveout_deviceout=999", "waveout_driver_out=wb-audio-no-device",
    "ks_devout=999", "ks_driver_out=wb-audio-no-device",
    "wasapi_devout=999", "wasapi_devout2=999", "wasapi_driver_out=wb-audio-no-device",
    "dsound_deviceout_0=1", "dsound_deviceout_1=1", "dsound_deviceout_2=1", "dsound_deviceout_3=1",
    "asio_driver=999", "asio_driver_name=wb-audio-no-device",
    "waveout_devicein=999", "ks_devin=999", "wasapi_devin=999", "wasapi_devin2=999",
    "audioclosestop=1", "audiocloseinactive=1"
)

$modeFile = "D:\projects\wordbomb\scripts\audio\dummy_mode.txt"
if (-not (Test-Path -LiteralPath $modeFile)) { Stop-Refusing "no dummy_mode.txt" }
$dummy = (Get-Content -LiteralPath $modeFile -Raw).Trim()
if ($dummy -notmatch '^\d+$') { Stop-Refusing "dummy_mode.txt does not hold a mode number" }

if (-not (Test-Path -LiteralPath $CfgFile)) { Stop-Refusing "no ini at $CfgFile" }
$cfg = (Resolve-Path -LiteralPath $CfgFile).Path
$workDir = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot "work"))
$cfgDir = [System.IO.Path]::GetDirectoryName($cfg)
if (-not ([System.IO.Path]::GetDirectoryName($cfgDir)).Equals($workDir, [System.StringComparison]::OrdinalIgnoreCase) -or
    [System.IO.Path]::GetFileName($cfgDir) -notmatch '^reaper-res-\d+$' -or [System.IO.Path]::GetFileName($cfg) -ne "reaper.ini") {
    Stop-Refusing "ini is not a dedicated work\reaper-res-<slot>\reaper.ini"
}

$sections = @{}
$current = ""
foreach ($line in [System.IO.File]::ReadAllLines($cfg)) {
    $t = $line.Trim()
    if ($t -match '^\[(.+)\]$') { $current = $Matches[1].ToLower(); if (-not $sections.ContainsKey($current)) { $sections[$current] = New-Object System.Collections.Generic.List[string] }; continue }
    if ($current -ne "") { $sections[$current].Add($t) }
}
foreach ($sec in @("reaper", "audioconfig")) {
    if (-not $sections.ContainsKey($sec)) { Stop-Refusing "ini has no [$sec] section" }
    $lines = $sections[$sec]
    $modes = @($lines | Where-Object { $_ -match '^mode=' })
    if ($modes.Count -ne 1 -or $modes[0] -ne "mode=$dummy") { Stop-Refusing "[$sec] mode is not the Dummy Audio mode $dummy" }
    foreach ($req in $silentOuts) {
        if (-not ($lines -contains $req)) { Stop-Refusing "[$sec] is missing $req" }
        $key = $req.Split("=")[0]
        $other = @($lines | Where-Object { $_.StartsWith("$key=") -and $_ -ne $req })
        if ($other.Count -gt 0) { Stop-Refusing "[$sec] sets $key twice" }
    }
}

if (-not (Test-Path -LiteralPath $Project)) { Stop-Refusing "no project at $Project" }
$proj = (Resolve-Path -LiteralPath $Project).Path
if ([System.IO.Path]::GetExtension($proj).ToLower() -ne ".rpp") { Stop-Refusing "target is not an .rpp project" }
$text = [System.IO.File]::ReadAllText($proj)
$m = [regex]::Match($text, '(?s)<MASTERFXLIST\r?\n(.*?)\r?\n  >\r?\n')
if (-not $m.Success) { Stop-Refusing "project has no master FX chain" }
$js = [regex]::Matches($m.Groups[1].Value, '<JS ([^\s"]+)')
if ($js.Count -eq 0 -or $js[$js.Count - 1].Groups[1].Value -ne "loser/masterLimiter") { Stop-Refusing "master chain does not end with loser/masterLimiter" }
if ($text -match '(?m)^\s*<(VST|AU|CLAP|DX|LV2)\b') { Stop-Refusing "project holds a non-JSFX plug-in" }
if ($text -notmatch '(?m)^\s*RENDER_FILE ') { Stop-Refusing "project has no render target" }

if (-not (Test-Path -LiteralPath $Reaper)) { Stop-Refusing "no REAPER at $Reaper" }
$cmd = "`"$Reaper`" -newinst -nosplash -noactivate -ignoreerrors -cfgfile `"$cfg`" -renderproject `"$proj`""
$code = [WobParkHiddenRender]::Run($Reaper, $cmd, [uint32]($TimeoutSec * 1000))
if ($code -eq -1) { Write-Error "REAPER timed out after $TimeoutSec s and the runner stopped the process it started"; exit 1 }
exit $code
