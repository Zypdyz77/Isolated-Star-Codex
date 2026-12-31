using System;
using System.IO;
using System.Diagnostics;
using System.Text.RegularExpressions;
using System.Reflection;

[assembly: AssemblyVersion("1.2.1.0")]
[assembly: AssemblyProduct("Isolated Star · 孤星")]

static class CodexApp {
    public static string Lookup(){
        var ps=new ProcessStartInfo(Path.Combine(Environment.SystemDirectory,@"WindowsPowerShell\v1.0\powershell.exe"),
            "-NoProfile -NonInteractive -Command \"(Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1).InstallLocation\"");
        ps.UseShellExecute=false;ps.CreateNoWindow=true;ps.RedirectStandardOutput=true;
        using(var p=Process.Start(ps)){
            if(!p.WaitForExit(15000))throw new Exception("查询 Windows 应用包超时。");
            string dir=p.StandardOutput.ReadToEnd().Trim();
            if(!Path.IsPathRooted(dir)||!Regex.IsMatch(Path.GetFileName(dir),@"^OpenAI\.Codex_[0-9.]+_(x64|arm64)__2p2nqsd0c76g0$",RegexOptions.IgnoreCase))
                throw new Exception("无法定位此账户安装的官方 Codex 应用包。");
            string exe=Path.Combine(dir,"app","ChatGPT.exe");
            if(!File.Exists(exe)||!File.Exists(Path.Combine(dir,"app","resources","owl-app.ini")))
                throw new Exception("此版本的 Codex 运行时尚未适配。");
            return exe;
        }
    }
}
