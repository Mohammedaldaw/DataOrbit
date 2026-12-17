// DataOrbit launcher: double-click to serve the site on http://localhost:8765 and open it in the browser.
// Lives in the system tray (right-click the icon → Open / Quit). Starting it again just opens a new tab.
// The port is fixed on purpose: the browser keys saved progress to the address, so it must never change.
// Build: powershell -ExecutionPolicy Bypass -File launcher\build.ps1
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Windows.Forms;

static class DataOrbitLauncher
{
    const int Port = 8765;
    static readonly string Url = "http://localhost:" + Port + "/";
    static string root;
    static HttpListener listener;

    static readonly Dictionary<string, string> Types = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        { ".html", "text/html; charset=utf-8" }, { ".css", "text/css; charset=utf-8" },
        { ".js", "application/javascript; charset=utf-8" }, { ".json", "application/json" },
        { ".svg", "image/svg+xml" }, { ".png", "image/png" }, { ".ico", "image/x-icon" },
        { ".md", "text/plain; charset=utf-8" }, { ".woff2", "font/woff2" },
        { ".wav", "audio/wav" }, { ".mp3", "audio/mpeg" }, { ".ogg", "audio/ogg" }
    };

    [STAThread]
    static void Main()
    {
        root = Path.GetFullPath(AppDomain.CurrentDomain.BaseDirectory);
        bool first;
        using (var mutex = new Mutex(true, "Local\\DataOrbitLauncher", out first))
        {
            if (!first) { OpenBrowser(); return; }          // already running: just open a tab

            if (!File.Exists(Path.Combine(root, "index.html")))
            {
                MessageBox.Show("Keep \"DataOrbit.exe\" inside the DataOrbit folder, next to index.html.\n\nLooked in: " + root,
                    "DataOrbit", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return;
            }
            try
            {
                listener = new HttpListener();
                listener.Prefixes.Add(Url);
                listener.Start();
            }
            catch (HttpListenerException ex)
            {
                // Another launcher (an older build, or one started another way) may already be serving the site.
                // Then there is nothing wrong: just open it.
                if (SiteAlreadyServed()) { OpenBrowser(); return; }
                MessageBox.Show("Port " + Port + " is already used by another program, so DataOrbit can't start.\n\n" +
                    "If an older DataOrbit or DE Academy launcher is in the tray, quit it and try again.\n\n" + ex.Message,
                    "DataOrbit", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return;
            }
            new Thread(Serve) { IsBackground = true }.Start();

            Application.EnableVisualStyles();
            var tray = new NotifyIcon
            {
                Icon = LoadIcon(),
                Text = "DataOrbit (localhost:" + Port + ")",
                Visible = true
            };
            var menu = new ContextMenuStrip();
            menu.Items.Add("Open DataOrbit", null, delegate { OpenBrowser(); });
            menu.Items.Add("Open lessons folder", null, delegate { Process.Start("explorer.exe", "\"" + root + "\""); });
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("Quit", null, delegate { tray.Visible = false; listener.Stop(); Application.Exit(); });
            tray.ContextMenuStrip = menu;
            tray.DoubleClick += delegate { OpenBrowser(); };

            OpenBrowser();
            tray.ShowBalloonTip(3000, "DataOrbit is running", "It stays in the tray. Right-click the icon to open it again or quit.", ToolTipIcon.Info);
            Application.Run();
            tray.Dispose();
        }
    }

    // Opens the site in the user's default browser.
    static void OpenBrowser()
    {
        try { Process.Start(new ProcessStartInfo(Url) { UseShellExecute = true }); } catch { }
    }

    // True when something on the port already answers with the DataOrbit page.
    static bool SiteAlreadyServed()
    {
        try
        {
            var req = (HttpWebRequest)WebRequest.Create(Url);
            req.Timeout = 2000; req.ReadWriteTimeout = 2000;
            using (var resp = (HttpWebResponse)req.GetResponse())
            using (var reader = new StreamReader(resp.GetResponseStream()))
                return resp.StatusCode == HttpStatusCode.OK && reader.ReadToEnd().Contains("<title>DataOrbit</title>");
        }
        catch { return false; }
    }

    static Icon LoadIcon()
    {
        try { return Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { return SystemIcons.Application; }
    }

    static void Serve()
    {
        while (listener.IsListening)
        {
            HttpListenerContext ctx;
            try { ctx = listener.GetContext(); } catch { return; }
            ThreadPool.QueueUserWorkItem(delegate { Handle(ctx); });
        }
    }

    static void Handle(HttpListenerContext ctx)
    {
        var res = ctx.Response;
        try
        {
            string rel = Uri.UnescapeDataString(ctx.Request.Url.AbsolutePath).TrimStart('/');
            if (rel == "") rel = "index.html";
            string full = Path.GetFullPath(Path.Combine(root, rel.Replace('/', Path.DirectorySeparatorChar)));
            if (!full.StartsWith(root, StringComparison.OrdinalIgnoreCase) || !File.Exists(full))
            {
                res.StatusCode = 404;
                byte[] nf = Encoding.UTF8.GetBytes("Not found");
                res.ContentLength64 = nf.Length;
                res.OutputStream.Write(nf, 0, nf.Length);
                res.Close();
                return;
            }
            byte[] bytes = File.ReadAllBytes(full);
            string type;
            res.ContentType = Types.TryGetValue(Path.GetExtension(full), out type) ? type : "application/octet-stream";
            res.Headers.Add("Cache-Control", "no-cache");
            res.ContentLength64 = bytes.Length;
            if (ctx.Request.HttpMethod != "HEAD") res.OutputStream.Write(bytes, 0, bytes.Length);
            res.Close();
        }
        catch { try { res.Abort(); } catch { } }
    }
}
