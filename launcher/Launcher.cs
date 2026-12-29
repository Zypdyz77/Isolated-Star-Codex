using System;
using System.IO;
using System.IO.Pipes;
using System.Reflection;
using System.Text;
using System.Diagnostics;
using System.Threading;
using System.Drawing;
using System.Windows.Forms;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Collections.Concurrent;
using System.Text.RegularExpressions;
using D = System.Collections.Generic.Dictionary<string,object>;

class Astra {
    const string Label="Ad Astra · 孤星 1.1.4";
    const string Guard="window===top && location.protocol==='app:' && location.host==='-'";
    const string Key="window[Symbol.for('ad-astra.private-launcher.v1')]";
    static readonly JavaScriptSerializer json=new JavaScriptSerializer();
    static readonly BlockingCollection<string> replies=new BlockingCollection<string>(32);
    static AnonymousPipeServerStream fromApp, toApp;
    static Process app;
    static NotifyIcon icon;
    static string bundle,session,target,profile,report;
    static int serial;
    static volatile bool paused,showSettings,finished;
    static string config;
    static DateTime checkedWrite;
    static long checkedLength;
    static int readTicks;
    static bool readError;
    static bool configured;
    // Observe only the user plugin section written by the Codex plugin manager.
    // No other settings are retained or sent to the renderer.
    static bool PluginEnabled(){
        try {
            readError=false;
            var info=new FileInfo(config);
            if(!info.Exists){checkedWrite=DateTime.MinValue;readError=true;return configured=false;}
            DateTime stamp=info.LastWriteTimeUtc;
            long length=info.Length;
            if(stamp==checkedWrite && length==checkedLength && ++readTicks<5)return configured;
            bool section=false,value=false;
            using(var file=new FileStream(config,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete))
            using(var reader=new StreamReader(file)){
                string line;
                while((line=reader.ReadLine())!=null){
                    line=line.TrimStart();
                    if(line.StartsWith("[")){
                        section=Regex.IsMatch(line,@"^\[\s*plugins\s*\.\s*[""']ad-astra@astra-local[""']\s*\]\s*(#.*)?$");
                    } else if(section && Regex.IsMatch(line,@"^enabled\s*=")){
                        value=Regex.IsMatch(line,@"^enabled\s*=\s*true\s*(#.*)?$");
                        break;
                    }
                }
            }
            checkedWrite=stamp;checkedLength=length;readTicks=0;
            return configured=value;
        } catch(IOException){readError=true;return false;}catch(UnauthorizedAccessException){readError=true;return false;}
    }
    static void TestSwitch(bool value){
        if(!test)throw new InvalidOperationException();
        File.WriteAllText(config,"[plugins.\"ad-astra@astra-local\"]\nenabled = "+(value?"true":"false")+"\n");
        checkedWrite=DateTime.MinValue;
    }
    static bool test;
    static void Log(string s) { if(test)File.AppendAllText(report,s+Environment.NewLine); }
    static string Lookup(){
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
    static bool Running(string exe){
        foreach(var proc in Process.GetProcessesByName("ChatGPT")){
            using(proc)try{
                if(proc.SessionId==Process.GetCurrentProcess().SessionId &&
                  (String.Equals(proc.MainModule.FileName,exe,StringComparison.OrdinalIgnoreCase)||
                  proc.MainModule.FileName.IndexOf(@"\OpenAI.Codex_",StringComparison.OrdinalIgnoreCase)>=0))return true;
            }catch{}
        }
        return false;
    }
    static void Launch(string exe){
        toApp=new AnonymousPipeServerStream(PipeDirection.Out,HandleInheritability.Inheritable);
        fromApp=new AnonymousPipeServerStream(PipeDirection.In,HandleInheritability.Inheritable);
        var start=new ProcessStartInfo(exe,"--remote-debugging-pipe --remote-debugging-io-pipes="+
            toApp.GetClientHandleAsString()+","+fromApp.GetClientHandleAsString());
        start.UseShellExecute=false;
        start.WorkingDirectory=Path.GetDirectoryName(exe);
        if(test){
            profile=Path.Combine(Path.GetTempPath(),"Astra-test-"+Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(profile);
            config=Path.Combine(profile,"mock-plugin.toml");
            TestSwitch(true);
            var testHome=Directory.CreateDirectory(Path.Combine(profile,"home")).FullName;
            File.WriteAllText(Path.Combine(testHome,"config.toml"),"[desktop]\nappearanceTheme = \"light\"\n");
            start.EnvironmentVariables["CODEX_HOME"]=testHome;
            start.EnvironmentVariables["CODEX_ELECTRON_USER_DATA_PATH"]=Path.Combine(profile,"web");
            start.Arguments+=" --user-data-dir=\""+Path.Combine(profile,"web")+"\" --no-first-run";
        }
        app=Process.Start(start);
        Log("Temporary instance "+app.Id+" "+profile);
        toApp.DisposeLocalCopyOfClientHandle();fromApp.DisposeLocalCopyOfClientHandle();
        new Thread(Read){IsBackground=true}.Start();
    }
    static void Read(){
        try{
            var buf=new byte[16384];
            using(var line=new MemoryStream()){
                int n;
                while((n=fromApp.Read(buf,0,buf.Length))>0){
                    int start=0;
                    for(int i=0;i<n;i++){
                        if(buf[i]!=0)continue;
                        line.Write(buf,start,i-start);
                        if(line.Length>0)replies.Add(Encoding.UTF8.GetString(line.ToArray()));
                        line.SetLength(0);start=i+1;
                    }
                    line.Write(buf,start,n-start);
                    if(line.Length>2000000)break;
                }
            }
        }catch(IOException){}catch(ObjectDisposedException){}
        finally{replies.CompleteAdding();}
    }
    static D Call(string method,object parameters,bool page){
        var msg=new D{{"id",++serial},{"method",method},{"params",parameters}};
        if(page)msg.Add("sessionId",session);
        byte[] bytes=Encoding.UTF8.GetBytes(json.Serialize(msg)+"\0");
        toApp.Write(bytes,0,bytes.Length);toApp.Flush();
        string raw;
        while(replies.TryTake(out raw,12000)){
            D obj=json.Deserialize<D>(raw);
            if(!obj.ContainsKey("id")||(int)obj["id"]!=serial)continue;
            if(obj.ContainsKey("error"))return null;
            return obj["result"] as D;
        }
        throw new IOException("未收到客户端的管道响应。请完全退出 Codex 后重试。");
    }
    static string Eval(string expression){
        D res=Call("Runtime.evaluate",new {expression=expression,returnByValue=true,silent=true},true);
        if(res==null||res.ContainsKey("exceptionDetails"))return "error";
        var result=(D)res["result"];
        return result.ContainsKey("value") ? Convert.ToString(result["value"]) : "empty";
    }
    static bool Attach(){
        var list=Call("Target.getTargets",new {filter=new object[]{new {type="page",exclude=false},new {exclude=true}}},false);
        if(list==null)return false;
        foreach(D page in (System.Collections.IEnumerable)list["targetInfos"]){
            if((string)page["type"]!="page")continue;
            if(!Regex.IsMatch((string)page["url"],@"^app://-/(?:installed/[A-Za-z0-9_.-]+/)?index\.html(?:[?#].*)?$"))continue;
            target=(string)page["targetId"];
            var r=Call("Target.attachToTarget",new {targetId=target,flatten=true},false);
            if(r==null)continue;
            session=(string)r["sessionId"];return true;
        }
        return false;
    }
    static void Notice(string s){
        if(test){Log(s);return;}
        icon.Text=Label+" · "+s;
        icon.ShowBalloonTip(3000,Label,s,ToolTipIcon.Info);
    }
    static string ApplySwitch(string status){
        bool active=PluginEnabled();
        if(!active || paused){
            if(status!="absent")Eval("("+Guard+") && "+Key+"?.dispose()");
            return readError?"unavailable":active?"paused":"off";
        }
        return status=="absent"?Eval(bundle):status;
    }
    static void Run(){
        string last="";
        int tries=0;
        while(!app.HasExited){
            if(session==null&&!Attach()){
                if(++tries>45)throw new Exception("未找到受支持的 Codex 主窗口。请检查是否已彻底退出上次启动的客户端。");
                Thread.Sleep(800);continue;
            }
            tries=0;
            string status=Eval("("+Guard+") ? ("+Key+"?.status() ?? 'absent') : 'skip'");
            if(status=="error"||status=="skip"){
                Call("Target.detachFromTarget",new {sessionId=session},false);
                session=null;Thread.Sleep(1200);continue;
            }
            status=ApplySwitch(status);
            if(showSettings && status=="off"){showSettings=false;Notice("请在设置 → 插件中启用孤星主题");}
            if(showSettings && (status=="ready"||status=="waiting")){
                showSettings=false;Eval("("+Guard+") && "+Key+"?.settings()");
            }
            if(status!=last){
                if(status=="ready")Notice("已启用，Ctrl+Alt+J 打开设置");
                else if(status=="waiting")Notice("样式已加载，等待工作区");
                else if(status=="off")Notice("插件已停用，已恢复原界面");
                else if(status=="unavailable")Notice("无法读取插件配置，已恢复原界面");
                else if(status=="paused")Notice("已临时暂停，请在托盘取消暂停");
                else if(status=="conflict")Notice("已有同名主题，请勿重复加载");
                else Notice("未能应用主题");
                last=status;
            }
            if(test){
                Log("state="+status);
                string nativeLight=Eval("matchMedia('(prefers-color-scheme: light)').matches");
                Log("native light appearance="+nativeLight);
                if(nativeLight!="True")throw new Exception("浅色窗口按钮检查失败");
                if(status!="waiting"&&status!="ready")throw new Exception("测试无法挂载主题");
                using(var sr=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("contrast-test.js"))){
                    string contrast=Eval(sr.ReadToEnd());
                    Log("contrast="+contrast);
                    if(!contrast.StartsWith("PASS"))throw new Exception("对比度检查失败");
                }
                TestSwitch(false);
                if(ApplySwitch(status)!="off"||Eval("!document.querySelector('[data-astra-slot],#codex-plus-ext-ad-astra-codex,dialog.aa-panel')&&!document.documentElement.hasAttribute('data-ad-astra')")!="True")throw new Exception("停用清理失败");
                TestSwitch(true);
                status=ApplySwitch("absent");
                if(status!="waiting"&&status!="ready")throw new Exception("重新启用失败");
                Log("switch on/off/on=PASS");
                string result=Eval("(()=>{"+ 
                    "const a=document.querySelector('dialog.aa-panel');if(!a)return 'no-panel';"+
                    Key+".settings();if(!a.open)return 'no-dialog';"+
                    "const colors=new Set();for(const b of a.querySelectorAll('[data-phase]')){b.click();if(document.documentElement.dataset.adAstra!==b.dataset.phase)return 'bad-phase';colors.add(getComputedStyle(a).backgroundColor)}if(colors.size!==3)return 'bad-background';"+
                    "const count=a.querySelectorAll('[data-phase]').length;"+
                    Key+".dispose();return count===3&&!document.querySelector('dialog.aa-panel,[data-aa-usage]')&&!document.documentElement.hasAttribute('data-ad-astra')?'PASS':'FAIL'})()");
                Log("three themes and cleanup="+result);
                if(result!="PASS")throw new Exception("隔离实测未通过");
                Log("remount="+Eval(bundle));
                Eval(Key+".dispose()");
                return;
            }
            Thread.Sleep(800);
        }
        if(last=="")throw new Exception("客户端已退出或已在运行，主题未连接。");
    }
    static void Work(){
        try{Run();}
        catch(Exception e){
            if(test)Log("ERROR "+e.Message);
            else if(!app.HasExited||session==null)MessageBox.Show(e.Message,Label);
        } finally {
            if(test && app!=null && !app.HasExited && Directory.Exists(Path.Combine(profile,"web"))){
                try{Call("Browser.close",new {},false);}catch{}
                if(!app.WaitForExit(4000)&&!app.HasExited)app.Kill();
            }
            if(toApp!=null)toApp.Dispose();
            if(fromApp!=null)fromApp.Dispose();
            finished=true;
        }
    }
    [STAThread] static void Main(string[] args){
        test=args.Length==1&&args[0]=="--isolated-test";
        if(test)report=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"isolated-test.txt");
        var home=Environment.GetEnvironmentVariable("CODEX_HOME");
        if(String.IsNullOrWhiteSpace(home))home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),".codex");
        config=Path.Combine(home,"config.toml");
        if(args.Length==1 && args[0]=="--check-plugin"){Environment.ExitCode=PluginEnabled()?0:readError?3:2;return;}
        using(var mutex=new Mutex(true,test?@"Local\AstraIsolatedCheck":@"Local\AstraCodexLauncher11",out created)){
            if(!created){if(!test)MessageBox.Show("启动器已在运行，请查看系统托盘。",Label);return;}
            try{
                using(var sr=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("theme.js")))bundle=sr.ReadToEnd();
                string exe=Lookup();
                if(test)Log("Active instance protection="+Running(exe));
                while(!test&&Running(exe)){
                    if(MessageBox.Show("请保存工作，完全退出 Codex（含系统托盘），再点“重试”。\n启动器不会自动关闭你的窗口。",Label,MessageBoxButtons.RetryCancel,MessageBoxIcon.Information)!=DialogResult.Retry)return;
                }
                Launch(exe);
                if(test){Work();return;}
                Application.EnableVisualStyles();
                var menu=new ContextMenuStrip();
                var toggle=new ToolStripMenuItem("临时暂停本次主题"){Checked=false,CheckOnClick=true};
                menu.Items.Add("主题设置",null,delegate{toggle.Checked=false;showSettings=true;});
                toggle.CheckedChanged+=delegate{paused=toggle.Checked;};
                menu.Items.Add(toggle);
                menu.Items.Add("开关与退出说明",null,delegate{MessageBox.Show("请在 Codex 的设置 → 插件里控制孤星主题。完全退出 Codex 后，启动器会自动结束。",Label);});
                icon=new NotifyIcon{Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath),Text=Label,ContextMenuStrip=menu,Visible=true};
                icon.DoubleClick+=delegate{toggle.Checked=false;showSettings=true;};
                var clock=new System.Windows.Forms.Timer{Interval=500};
                clock.Tick+=delegate{if(finished)Application.ExitThread();};clock.Start();
                new Thread(Work){IsBackground=true}.Start();
                Application.Run();
            } catch(Exception e){if(test)Log("ERROR "+e.Message);else MessageBox.Show(e.Message,Label);}
            finally{if(icon!=null)icon.Dispose();}
        }
    }
    static bool created;
}
