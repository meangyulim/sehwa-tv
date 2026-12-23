// Windows 화면보호기를 바로 띄우고, 끝나면 PC를 잠급니다.
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

static class TreeLock
{
    [DllImport("user32.dll")] static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
    [DllImport("user32.dll")] static extern bool SystemParametersInfo(uint a, uint b, ref int v, uint f);
    [DllImport("user32.dll")] static extern bool LockWorkStation();
    [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);

    static bool SaverRunning() { int v = 0; SystemParametersInfo(0x72, 0, ref v, 0); return v != 0; }

    static bool KeyDown()
    {
        for (int k = 1; k < 255; k++) if ((GetAsyncKeyState(k) & 0x8000) != 0) return true;
        return false;
    }

    [STAThread]
    static void Main()
    {
        bool first;
        using (var once = new Mutex(true, "TreeLock.Once", out first))
        {
            if (!first) return;
            string scr = Registry.GetValue(@"HKEY_CURRENT_USER\Control Panel\Desktop", "SCRNSAVE.EXE", null) as string;
            if (string.IsNullOrEmpty(scr))
            {
                MessageBox.Show("Windows 화면보호기가 선택되어 있지 않습니다. 화면보호기 설정에서 Wallpaper Engine을 먼저 선택하세요.", "Tree Lock");
                return;
            }
            // 손을 떼는 순간 바로 시작합니다 (키를 떼는 동작에 꺼지지 않도록).
            for (int i = 0; i < 100 && KeyDown(); i++) Thread.Sleep(20);
            Thread.Sleep(60);
            using (var form = new Form())
            {
                SendMessage(form.Handle, 0x0112, new IntPtr(0xF140), IntPtr.Zero);
                for (int i = 0; i < 80 && !SaverRunning(); i++) Thread.Sleep(50);
                if (SaverRunning()) while (SaverRunning()) Thread.Sleep(100);
                else
                {
                    try { using (var p = Process.Start(scr, "/s")) if (p != null) p.WaitForExit(); }
                    catch (Exception e) { MessageBox.Show("화면보호기를 실행하지 못했습니다: " + e.Message, "Tree Lock"); }
                }
            }
            LockWorkStation();
        }
    }
}
