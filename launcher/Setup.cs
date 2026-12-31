using System;
using System.IO;
using System.Linq;
using System.Threading;
using System.Reflection;
using System.Diagnostics;
using System.Text;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using System.Collections.Generic;

class Setup {
    const string Title="Isolated Star · 孤星 1.2.1";
    const string Plugin="ad-astra@astra-local";
    const string Host="Ad-Astra-Host.exe";
    static readonly JavaScriptSerializer Json=new JavaScriptSerializer();
    static readonly string Home=Path.GetFullPath(Environment.GetEnvironmentVariable("CODEX_HOME") ??
        Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),".codex"));
#if ISOLATED_SETUP
    static readonly string Root=Path.Combine(Home,"isolated-install");
#else
    static readonly string Root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Ad-Astra-Codex");
#endif
    static readonly string StatePath=Path.Combine(Root,"install.json");
    static readonly string Backup=Path.Combine(Root,"Codex.lnk.bak");
    static readonly string Helper=Path.Combine(Root,Host);
    static readonly Assembly Package=Assembly.GetExecutingAssembly();
    static string cli;
    class State {
        public string Link, CodexHome, MarketRoot;
        public bool OwnMarket, OwnPlugin;
    }
    class Market { public string name{get;set;} public string root{get;set;} }
    class Entry { public string pluginId{get;set;} public bool enabled{get;set;} public string version{get;set;} }
    class Catalog { public Market[] marketplaces{get;set;} public Entry[] installed{get;set;} }
    static bool Same(string a,string b){return string.Equals(a,b,StringComparison.OrdinalIgnoreCase);}
    static Catalog Run(string args){
        var info=new ProcessStartInfo(cli,"plugin "+args+" --json"){
            UseShellExecute=false,CreateNoWindow=true,WorkingDirectory=Path.GetDirectoryName(Root),
            RedirectStandardOutput=true,RedirectStandardError=true,
            StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8
        };
        info.EnvironmentVariables["CODEX_HOME"]=Home;
        using(var p=Process.Start(info)){
            var output=p.StandardOutput.ReadToEndAsync();
            var errors=p.StandardError.ReadToEndAsync();
            if(!p.WaitForExit(60000)){
                try{p.Kill();}catch(InvalidOperationException){}
                throw new Exception("Codex 插件管理超时。请重试。");
            }
            if(p.ExitCode!=0)throw new Exception("Codex 插件命令失败："+args+"\n"+errors.Result.Trim());
            return Json.Deserialize<Catalog>(output.Result);
        }
    }
    static Market FindMarket(){
        return Run("marketplace list").marketplaces.SingleOrDefault(m=>m.name=="astra-local");
    }
    static Entry FindEntry(){
        return Run("list -m astra-local").installed.SingleOrDefault(p=>p.pluginId==Plugin);
    }
    static dynamic Shortcut(string file){
        if(!Same(Path.GetFileName(file),"Codex.lnk") || !File.Exists(file) ||
           (File.GetAttributes(file)&FileAttributes.ReparsePoint)!=0)
            throw new Exception("请选择已有的 Codex.lnk 快捷方式。");
        dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell",true));
        return shell.CreateShortcut(file);
    }
    static bool Original(dynamic link){
        string target=link.TargetPath, args=link.Arguments;
        return (Same(target,Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe"))
             && Same(args,@"shell:AppsFolder\OpenAI.Codex_2p2nqsd0c76g0!App"))
             || (string.IsNullOrEmpty(args) && Same(target,CodexApp.Lookup()));
    }
    static bool Managed(string file){
        dynamic link=Shortcut(file);
        return Same(link.TargetPath,Helper) && string.IsNullOrEmpty(link.Arguments);
    }
    static void Connect(string file){
        dynamic link=Shortcut(file);
        if(!Original(link))throw new Exception("仅支持指向官方 Codex 应用的快捷方式。原文件已保留。");
        string icon=link.IconLocation;
        link.TargetPath=Helper;
        link.Arguments="";
        if(!string.IsNullOrEmpty(icon))link.IconLocation=icon;
        link.Save();
        if(!Managed(file))throw new Exception("无法确认快捷方式的目标。");
    }
    static IEnumerable<string> Files(){
        foreach(string name in Package.GetManifestResourceNames()){
            if(name.StartsWith("payload/"))yield return name.Substring(8).Replace('/','\\');
        }
    }
    static void Extract(string name){
        var path=Path.Combine(Root,name);
        Directory.CreateDirectory(Path.GetDirectoryName(path));
        using(var src=Package.GetManifestResourceStream("payload/"+name.Replace('\\','/')))
        using(var dest=File.Create(path))src.CopyTo(dest);
    }
    static State Load(){
        if(!File.Exists(StatePath))return null;
        var state=Json.Deserialize<State>(File.ReadAllText(StatePath));
        if(!Same(state.CodexHome,Home))throw new Exception("请使用安装时的 CODEX_HOME 进行维护。");
        if(!File.Exists(Backup))throw new Exception("找不到原快捷方式备份，请先检查 "+Backup);
        return state;
    }
    static void Save(State state){
        var temp=StatePath+".pending";
        File.WriteAllText(temp,Json.Serialize(state));
        if(File.Exists(StatePath))File.Replace(temp,StatePath,null);
        else File.Move(temp,StatePath);
    }
    static void CheckIdle(){
        if(!File.Exists(Helper))return;
        try{using(File.Open(Helper,FileMode.Open,FileAccess.ReadWrite,FileShare.None)){}}
        catch(IOException){throw new Exception("请保存工作，彻底退出 Codex（含托盘）后再更新或卸载。");}
    }
    static void Install(State state,string file){
        bool first=state==null;
        if(first){
            if(Directory.Exists(Root) && Directory.EnumerateFileSystemEntries(Root).Any())
                throw new Exception("安装目录中已有其他文件，请先检查 "+Root);
            if(!Original(Shortcut(file)))throw new Exception("所选快捷方式没有指向官方 Codex，未作修改。");
            state=new State{Link=file,CodexHome=Home};
        }else{
            file=state.Link;
            if(!Managed(file) && !Original(Shortcut(file)))throw new Exception("快捷方式已改作其他用途，未作修改。");
            CheckIdle();
        }
        var market=FindMarket();
        var entry=market==null?null:FindEntry();
        if(market!=null && !Same(market.root,Root) &&
            !File.Exists(Path.Combine(market.root,@"plugins\ad-astra\.codex-plugin\plugin.json")))
            throw new Exception("已有其他来源使用 astra-local，请先检查 "+market.root);
        if(first){
            Directory.CreateDirectory(Root);
            File.Copy(file,Backup,false);
            Save(state);
        }
        // Keep an existing manual install and its enabled/disabled preference.
        bool touched=false;
        try{
            if(market!=null && !Same(market.root,Root)){
                state.OwnMarket=false;
                if(!Same(market.root,state.MarketRoot))state.OwnPlugin=false;
            }
            state.MarketRoot=market==null?Root:market.root;
            if(!first && File.Exists(Helper))File.Copy(Helper,Helper+".previous",true);
            foreach(var name in Files())Extract(name);
            if(market==null){
                Run("marketplace add \""+Root+"\"");
                state.OwnMarket=true;
                Save(state);
            }
            var manifest=Path.Combine(state.MarketRoot,@"plugins\ad-astra\.codex-plugin\plugin.json");
            if(entry==null){
                Run("add "+Plugin);
                state.OwnPlugin=true;
            }else if(entry.enabled && entry.version!=PluginVersion &&
                     File.Exists(manifest) &&
                     Json.Deserialize<Entry>(File.ReadAllText(manifest)).version==PluginVersion){
                Run("add "+Plugin);
            }
            Save(state);
            if(FindEntry()==null)throw new Exception("未找到已安装的孤星插件。");
            if(!Managed(file)){
                touched=true;
                Connect(file);
            }
            File.Delete(Helper+".previous");
        }catch{
            if(touched)File.Copy(Backup,file,true);
            if(!first && File.Exists(Helper+".previous"))File.Copy(Helper+".previous",Helper,true);
            if(first)Remove(state);
            throw;
        }
    }
    static string PluginVersion {
        get{
            using(var reader=new StreamReader(Package.GetManifestResourceStream("payload/plugins/ad-astra/.codex-plugin/plugin.json")))
                return Json.Deserialize<Entry>(reader.ReadToEnd()).version;
        }
    }
    static void Remove(State state){
        if(state==null)return;
        CheckIdle();
        if(File.Exists(state.Link) && Managed(state.Link))File.Copy(Backup,state.Link,true);
        if(state.OwnMarket || state.OwnPlugin){
            var market=FindMarket();
            if(market!=null && Same(market.root,state.MarketRoot)){
                if(state.OwnPlugin && FindEntry()!=null)Run("remove "+Plugin);
                if(state.OwnMarket && Same(market.root,Root))Run("marketplace remove astra-local");
            }
        }
        // Only remove the named files from this package. Leave unrelated files alone.
        var dirs=new HashSet<string>();
        foreach(var name in Files()){
            var path=Path.Combine(Root,name);
            File.Delete(path);
            for(var dir=Path.GetDirectoryName(path);dir!=Root;dir=Path.GetDirectoryName(dir))dirs.Add(dir);
        }
        foreach(var dir in dirs.OrderByDescending(d=>d.Length))
            if(Directory.Exists(dir) && !Directory.EnumerateFileSystemEntries(dir).Any())Directory.Delete(dir);
        File.Delete(Helper+".previous");
        File.Delete(StatePath+".pending");
        File.Delete(StatePath);
        File.Delete(Backup);
        if(!Directory.EnumerateFileSystemEntries(Root).Any())Directory.Delete(Root);
    }
    static string SelectLink(){
        string file=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),"Codex.lnk");
        if(File.Exists(file))return file;
        using(var picker=new OpenFileDialog{Title="选择原有的 Codex 快捷方式",Filter="Codex 快捷方式|Codex.lnk",DereferenceLinks=false}){
            return picker.ShowDialog()==DialogResult.OK?picker.FileName:null;
        }
    }
    [STAThread] static int Main(string[] args){
        bool interactive=args.Length==0;
        bool created;
        using(var mutex=new Mutex(true,@"Local\AdAstraSetup12",out created)){
            try{
                if(!created)throw new Exception("安装程序正在运行。");
                var state=Load();
                bool remove=args.Length==1 && args[0]=="--uninstall";
                if(!interactive && !remove && !(args.Length==2 && args[0]=="--install"))return 2;
                string file=state!=null?state.Link:remove?null:interactive?SelectLink():Path.GetFullPath(args[1]);
                if(file==null)return 0;
                if(!interactive && !remove && !Same(file,Path.GetFullPath(args[1])))
                    throw new Exception("已安装到另一个快捷方式，请先卸载。");
                if(interactive){
                    string help="使用原快捷方式打开 Codex，后台辅助程序会通过本地调试管道加载主题，可访问页面内容。完全退出 Codex 后辅助程序自动结束。\n\n"+file;
                    if(state!=null){
                        var result=MessageBox.Show(help+"\n\n是 = 更新或修复\n否 = 卸载并还原原快捷方式\n取消 = 不更改",Title,MessageBoxButtons.YesNoCancel);
                        if(result==DialogResult.Cancel)return 0;
                        remove=result==DialogResult.No;
                    }else if(MessageBox.Show(help+"\n\n是否备份并更新这个快捷方式，安装孤星插件？",Title,MessageBoxButtons.OKCancel)!=DialogResult.OK)return 0;
                }
#if ISOLATED_SETUP
                if(interactive || string.IsNullOrEmpty(Environment.GetEnvironmentVariable("CODEX_HOME")) ||
                   !File.Exists(Path.Combine(Home,".test-only")) ||
                   !Same(Path.GetDirectoryName(file),Home))return 2;
                cli=Environment.GetEnvironmentVariable("ASTRA_TEST_CLI");
#else
                if(!remove || state.OwnMarket || state.OwnPlugin)
                    cli=Path.Combine(Path.GetDirectoryName(CodexApp.Lookup()),@"resources\codex.exe");
#endif
                if(remove)Remove(state);else Install(state,file);
                if(interactive)MessageBox.Show(remove?"已卸载。安装前已有的插件和市场会保留。":"安装完成。请完全退出 Codex（含托盘），再用原快捷方式进入。\n在「设置 → 插件」中启停孤星，按 Ctrl + Alt + J 调整主题。",Title);
                return 0;
            }catch(Exception e){
                if(interactive)MessageBox.Show(e.Message,Title,MessageBoxButtons.OK,MessageBoxIcon.Error);
                else Console.Error.WriteLine(e.Message);
                return 1;
            }
        }
    }
}
