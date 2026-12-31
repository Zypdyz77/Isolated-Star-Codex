using System;
using System.IO;
using System.IO.Pipes;
using System.Reflection;
using System.Text;
using System.Diagnostics;
using System.Threading;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Collections.Concurrent;
using System.Text.RegularExpressions;
using D = System.Collections.Generic.Dictionary<string,object>;

class Astra {
    const string Label="Isolated Star · 孤星 1.2.5";
    const string Guard="window===top && location.protocol==='app:' && location.host==='-'";
    const string Key="window[Symbol.for('ad-astra.private-launcher.v1')]";
    static readonly JavaScriptSerializer json=new JavaScriptSerializer();
    static readonly BlockingCollection<string> replies=new BlockingCollection<string>(32);
    static AnonymousPipeServerStream fromApp, toApp;
    static Process app;

    static string bundle,session,target,profile,report;
    static int serial;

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
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr hwnd,int cmd);

    // Reuse an open window, including when the user has started Codex directly.
    static bool Running(bool activate){
        bool found=false;
        int sessionId=Process.GetCurrentProcess().SessionId;
        foreach(var proc in Process.GetProcessesByName("ChatGPT")){
            using(proc)try{
                if(proc.SessionId!=sessionId ||
                   proc.MainModule.FileName.IndexOf(@"\OpenAI.Codex_",StringComparison.OrdinalIgnoreCase)<0)continue;
                found=true;
                if(!activate)return true;
                var hwnd=proc.MainWindowHandle;
                if(hwnd==IntPtr.Zero)continue;
                if(IsIconic(hwnd))ShowWindowAsync(hwnd,9);
                SetForegroundWindow(hwnd);
                return true;
            }catch(InvalidOperationException){}catch(System.ComponentModel.Win32Exception){}
        }
        if(found && activate){
            // The official app may have no visible window while minimized to its tray.
            Process.Start(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe"),
                          @"shell:AppsFolder\OpenAI.Codex_2p2nqsd0c76g0!App");
        }
        return found;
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
    static string ApplySwitch(string status){
        bool active=PluginEnabled();
        if(!active){
            if(status!="absent")Eval("("+Guard+") && "+Key+"?.dispose()");
            return readError?"unavailable":"off";
        }
        return status=="absent"?Eval(bundle):status;
    }
    static void Run(){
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
                Log("reducedMotion="+Eval("matchMedia('(prefers-reduced-motion: reduce)').matches"));
                Log("visibility="+Eval("document.visibilityState"));
                string addOrbit=Eval(@"(()=>{
                    const view=document.createElement('main');
                    view.id='astra-test-pane';
                    view.setAttribute('data-app-shell-main-surface','');
                    view.style.cssText='position:fixed;top:0;left:0;width:960px;height:640px;pointer-events:none';
                    document.body.append(view);
                    document.querySelector('dialog.aa-panel [data-phase=monochrome]').click();
                    return !!view.querySelector('canvas.aa-orbit');
                })()");
                string readFrame=@"(()=>{
                    const c=document.querySelector('#astra-test-pane canvas.aa-orbit');
                    if(!c)return 'missing';
                    const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
                    // 以主星的高不透明度核心定位，避免仅凭扫描线移动判定成功。
                    let count=0,x=0,y=0;
                    for(let i=3;i<pixels.length;i+=4)if(pixels[i]>98){
                        const p=i>>2;
                        x+=p%c.width;y+=Math.floor(p/c.width);count++;
                    }
                    return count ? Math.round(x/count)+','+Math.round(y/count) : 'missing';
                })()";
                Thread.Sleep(300);
                string firstFrame=Eval(readFrame);
                Thread.Sleep(750);
                string secondFrame=Eval(readFrame);
                Log("canvas="+addOrbit+" satelliteA="+firstFrame+" satelliteB="+secondFrame);
                if(addOrbit!="True"||!Regex.IsMatch(firstFrame,@"^\d+,\d+$")||
                   !Regex.IsMatch(secondFrame,@"^\d+,\d+$")||firstFrame==secondFrame)
                    throw new Exception("星轨卫星未移动");
                Eval("document.querySelector('dialog.aa-panel [data-playback=still]').click()");
                string still=Eval(readFrame);
                Thread.Sleep(350);
                if(!Regex.IsMatch(still,@"^\d+,\d+$") || still!=Eval(readFrame))
                    throw new Exception("星轨未暂停");
                Log("orbit playback and pause=PASS");
                Eval("document.querySelector('dialog.aa-panel [data-reset]').click()");
                Eval("document.querySelector('#astra-test-pane')?.remove()");
                TestSwitch(false);
                if(ApplySwitch(status)!="off"||Eval("!document.querySelector('[data-astra-slot],#codex-plus-ext-ad-astra-codex,dialog.aa-panel')&&!document.documentElement.hasAttribute('data-ad-astra')")!="True")throw new Exception("停用清理失败");
                TestSwitch(true);
                status=ApplySwitch("absent");
                if(status!="waiting"&&status!="ready")throw new Exception("重新启用失败");
                Log("switch on/off/on=PASS");
                // Exercise the actual modal and Chromium top layer, even when Windows reduces motion.
                Eval(Key+@".settings();document.querySelector('dialog [data-phase-motion=on]').click();
                    document.querySelector('dialog [data-phase=rhine]').click()");
                string wave="pending";
                for(int attempt=0;attempt<40 && wave=="pending";attempt++){
                    Thread.Sleep(30);
                    wave=Eval(@"(()=>{
                        const w=document.getElementById('aa-phase-wave');
                        if(!w)return 'pending';
                        return w.matches(':popover-open') && getComputedStyle(w).pointerEvents==='none' &&
                          w.querySelector('.aa-pw-reticle')?.getAnimations().some(a=>a.playState==='running') ?
                          'PASS':'FAIL';
                    })()");
                }
                Log("phase wave="+wave);
                if(wave!="PASS")throw new Exception("主题切换动画未播放");
                Eval("document.querySelector('dialog [data-reset]').click()");
                string result=Eval("(()=>{"+
                    "const a=document.querySelector('dialog.aa-panel');if(!a)return 'no-panel';"+
                    Key+".settings();if(!a.open)return 'no-dialog';"+
                    "const colors=new Set();for(const b of a.querySelectorAll('[data-phase]')){b.click();if(document.documentElement.dataset.adAstra!==b.dataset.phase)return 'bad-phase';colors.add(getComputedStyle(a).backgroundColor)}if(colors.size!==3)return 'bad-background';"+
                    "const count=a.querySelectorAll('[data-phase]').length;"+
                    Key+".dispose();return count===3&&!document.querySelector('dialog.aa-panel,[data-aa-usage],#aa-phase-wave')&&!document.documentElement.hasAttribute('data-ad-astra')?'PASS':'FAIL'})()");
                Log("three themes and cleanup="+result);
                if(result!="PASS")throw new Exception("隔离实测未通过");
                Log("remount="+Eval(bundle));
                Eval(Key+".dispose()");
                return;
            }
            Thread.Sleep(800);
        }
    }
    static void Work(){
        try{Run();}
        catch(Exception e){
            if(test){Log("ERROR "+e.Message);Environment.ExitCode=1;}
            else if(!app.HasExited)MessageBox.Show(e.Message,Label);
        } finally {
            if(test && app!=null && !app.HasExited && Directory.Exists(Path.Combine(profile,"web"))){
                try{Call("Browser.close",new {},false);}catch{}
                if(!app.WaitForExit(4000)&&!app.HasExited)app.Kill();
            }
            if(toApp!=null)toApp.Dispose();
            if(fromApp!=null)fromApp.Dispose();
        }
    }
    [STAThread] static void Main(string[] args){
        test=args.Length==1&&args[0]=="--isolated-test";
        if(test){report=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"isolated-test.txt");File.WriteAllText(report,"");}
        var home=Environment.GetEnvironmentVariable("CODEX_HOME");
        if(String.IsNullOrWhiteSpace(home))home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),".codex");
        config=Path.Combine(home,"config.toml");
        if(args.Length==1 && args[0]=="--check-plugin"){Environment.ExitCode=PluginEnabled()?0:readError?3:2;return;}
        using(var mutex=new Mutex(true,test?@"Local\AstraIsolatedCheck":@"Local\AstraCodexLauncher11",out created)){
            try{
                if(!created){if(!test)Running(true);return;}
                if(!test && Running(true))return;
                using(var sr=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("theme.js")))bundle=sr.ReadToEnd();
                string exe=CodexApp.Lookup();
                if(test)Log("Active instance protection="+Running(false));
                Launch(exe);
                Work();
            }catch(Exception e){
                if(test){Log("ERROR "+e.Message);Environment.ExitCode=1;}
                else MessageBox.Show(e.Message,Label,MessageBoxButtons.OK,MessageBoxIcon.Error);
            }
        }
    }
    static bool created;
}
