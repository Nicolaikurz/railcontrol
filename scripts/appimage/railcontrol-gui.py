#!/usr/bin/env python3
"""
Native Status-Fenster fuer das RailControl-AppImage.
Zeigt sich in Taskleiste / Alt+Tab sauber als "RailControl" (nicht als "zenity").
Unterstuetzt GTK4 -> GTK3 -> Tkinter.
Exit-Codes:
  0  = RailControl beenden
  42 = "USB-Rechte einrichten" gewaehlt
  43 = "Neu starten" gewaehlt (laedt ggf. neues AppImage)
"""
import os
import shutil
import subprocess
import sys
import webbrowser

LOCAL_URL = os.environ.get("RC_LOCAL_URL", "http://localhost:8082")
LAN_URL = os.environ.get("RC_LAN_URL", LOCAL_URL)
CONFIG_DIR = os.environ.get("RC_CONFIG_DIR", "")
SERIAL_WARNING = os.environ.get("RC_SERIAL_WARNING", "")
ICON_PATH = os.environ.get("RC_ICON_PATH", "")
APPIMAGE_PATH = os.environ.get("RC_APPIMAGE", "")
APP_ID = "org.railcontrol.RailControl"


def ensure_desktop_icon():
    """Registriert Icon + .desktop fuer Wayland/GNOME/KDE Taskleiste (ohne Root)."""
    if not ICON_PATH or not os.path.isfile(ICON_PATH):
        return
    try:
        data_home = os.environ.get("XDG_DATA_HOME") or os.path.join(os.path.expanduser("~"), ".local", "share")
        icon_dir = os.path.join(data_home, "icons", "hicolor", "256x256", "apps")
        os.makedirs(icon_dir, exist_ok=True)
        dst_png = os.path.join(icon_dir, f"{APP_ID}.png")
        shutil.copyfile(ICON_PATH, dst_png)

        svg_src = os.path.splitext(ICON_PATH)[0] + ".svg"
        if os.path.isfile(svg_src):
            svg_dir = os.path.join(data_home, "icons", "hicolor", "scalable", "apps")
            os.makedirs(svg_dir, exist_ok=True)
            shutil.copyfile(svg_src, os.path.join(svg_dir, f"{APP_ID}.svg"))

        apps_dir = os.path.join(data_home, "applications")
        os.makedirs(apps_dir, exist_ok=True)
        desktop_file = os.path.join(apps_dir, f"{APP_ID}.desktop")
        exec_cmd = APPIMAGE_PATH if APPIMAGE_PATH else "railcontrol"
        content = (
            "[Desktop Entry]\n"
            "Type=Application\n"
            "Name=RailControl\n"
            "Comment=Model Railway Control Software\n"
            f"Exec={exec_cmd}\n"
            f"Icon={dst_png}\n"
            "Terminal=false\n"
            "Categories=Utility;\n"
            f"StartupWMClass={APP_ID}\n"
            "NoDisplay=true\n"
        )
        with open(desktop_file, "w", encoding="utf-8") as f:
            f.write(content)
    except Exception:
        pass


def _qr_matrix_pure_python(text):
    """Minimaler ISO-18004 QR-Encoder (Version 1-4, Byte-Mode, EC-Level L, Maske 0)."""
    data = text.encode("utf-8")
    # (version, total_codewords, ec_codewords, align_pos)
    specs = [
        (1, 26, 7, []),
        (2, 44, 10, [18]),
        (3, 70, 15, [22]),
        (4, 100, 20, [26]),
    ]
    spec = None
    for s in specs:
        data_cw = s[1] - s[2]
        if len(data) <= data_cw - 2:
            spec = s
            break
    if spec is None:
        return None
    ver, total_cw, ec_cw, align = spec
    data_cw = total_cw - ec_cw
    size = 17 + 4 * ver

    # Bitstream: Mode 0100 (Byte), 8-bit length, payload, terminator, padding
    bits = [0, 1, 0, 0]
    for i in range(7, -1, -1):
        bits.append((len(data) >> i) & 1)
    for b in data:
        for i in range(7, -1, -1):
            bits.append((b >> i) & 1)
    for _ in range(min(4, data_cw * 8 - len(bits))):
        bits.append(0)
    while len(bits) % 8 != 0:
        bits.append(0)
    codewords = []
    for i in range(0, len(bits), 8):
        v = 0
        for j in range(8):
            v = (v << 1) | bits[i + j]
        codewords.append(v)
    pad = [0xEC, 0x11]
    pi = 0
    while len(codewords) < data_cw:
        codewords.append(pad[pi % 2])
        pi += 1

    # GF(256) Reed-Solomon (poly 0x11D)
    exp = [1] * 512
    log = [0] * 256
    x = 1
    for i in range(1, 255):
        x <<= 1
        if x & 0x100:
            x ^= 0x11D
        exp[i] = x
        log[x] = i
    for i in range(255, 512):
        exp[i] = exp[i - 255]

    gen = [1]
    for i in range(ec_cw):
        ng = [0] * (len(gen) + 1)
        for j, c in enumerate(gen):
            ng[j] ^= c
            if c:
                ng[j + 1] ^= exp[log[c] + i]
        gen = ng

    rem = list(codewords) + [0] * ec_cw
    for i in range(data_cw):
        coef = rem[i]
        if coef:
            for j in range(1, len(gen)):
                if gen[j]:
                    rem[i + j] ^= exp[log[coef] + log[gen[j]]]
    all_cw = codewords + rem[data_cw:]

    mat = [[None] * size for _ in range(size)]
    func = [[False] * size for _ in range(size)]

    def set_func(r, c, val):
        mat[r][c] = val
        func[r][c] = True

    def place_finder(r0, c0):
        for r in range(-1, 8):
            for c in range(-1, 8):
                rr, cc = r0 + r, c0 + c
                if 0 <= rr < size and 0 <= cc < size:
                    in_outer = (0 <= r <= 6 and 0 <= c <= 6)
                    val = in_outer and (r in (0, 6) or c in (0, 6) or (2 <= r <= 4 and 2 <= c <= 4))
                    set_func(rr, cc, val)

    place_finder(0, 0)
    place_finder(0, size - 7)
    place_finder(size - 7, 0)

    for i in range(8, size - 8):
        set_func(6, i, i % 2 == 0)
        set_func(i, 6, i % 2 == 0)

    for a in align:
        for r in range(-2, 3):
            for c in range(-2, 3):
                set_func(a + r, a + c, max(abs(r), abs(c)) != 1)

    set_func(size - 8, 8, True)
    # Format info for EC Level L (01) + Mask 0 (000) -> 0x77C4 (111011111000100)
    fmt = 0x77C4
    for i in range(6):
        set_func(8, i, bool((fmt >> (14 - i)) & 1))
        set_func(size - 1 - i, 8, bool((fmt >> (14 - i)) & 1))
    set_func(8, 7, bool((fmt >> 8) & 1))
    set_func(8, 8, bool((fmt >> 7) & 1))
    set_func(7, 8, bool((fmt >> 6) & 1))
    set_func(size - 7, 8, bool((fmt >> 8) & 1))
    set_func(8, size - 8, bool((fmt >> 7) & 1))
    for i in range(6):
        set_func(5 - i, 8, bool((fmt >> (5 - i)) & 1))
        set_func(8, size - 7 + i, bool((fmt >> (6 - i)) & 1))
    set_func(8, size - 1, bool(fmt & 1))

    # Place data bits (zigzag right-to-left) with Mask 0: (r + c) % 2 == 0
    bit_idx = 0
    total_bits = len(all_cw) * 8
    up = True
    c = size - 1
    while c > 0:
        if c == 6:
            c -= 1
        rows = range(size - 1, -1, -1) if up else range(size)
        for r in rows:
            for dc in (0, -1):
                cc = c + dc
                if not func[r][cc]:
                    b = 0
                    if bit_idx < total_bits:
                        b = (all_cw[bit_idx >> 3] >> (7 - (bit_idx & 7))) & 1
                        bit_idx += 1
                    if (r + cc) % 2 == 0:
                        b ^= 1
                    mat[r][cc] = bool(b)
        up = not up
        c -= 2
    return mat


def make_qr_png_bytes(url):
    qrenc = shutil.which("qrencode")
    if qrenc:
        try:
            res = subprocess.run(
                [qrenc, "-t", "PNG", "-s", "4", "-m", "2", "-o", "-", url],
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
                check=True,
                timeout=3,
            )
            if res.stdout:
                return res.stdout, "png"
        except Exception:
            pass

    mat = _qr_matrix_pure_python(url)
    if not mat:
        return None, None
    n = len(mat)
    margin = 2
    dim = n + margin * 2
    rects = []
    for r, row in enumerate(mat):
        for c, val in enumerate(row):
            if val:
                rects.append(f'<rect x="{c + margin}" y="{r + margin}" width="1" height="1"/>')
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {dim} {dim}" width="132" height="132">'
        f'<rect width="{dim}" height="{dim}" fill="#ffffff"/>'
        f'<g fill="#000000">{"".join(rects)}</g></svg>'
    )
    return svg.encode("utf-8"), "svg"


def load_qr_pixbuf(url, target_size=132):
    from gi.repository import GdkPixbuf
    raw, kind = make_qr_png_bytes(url)
    if not raw:
        return None
    try:
        loader = GdkPixbuf.PixbufLoader()
        loader.write(raw)
        loader.close()
        pb = loader.get_pixbuf()
        if pb and (pb.get_width() != target_size or pb.get_height() != target_size):
            pb = pb.scale_simple(target_size, target_size, GdkPixbuf.InterpType.NEAREST)
        return pb
    except Exception:
        return None


def run_gtk4():
    import gi
    gi.require_version("Gtk", "4.0")
    from gi.repository import Gdk, GLib, Gtk

    GLib.set_application_name("RailControl")
    GLib.set_prgname(APP_ID)

    exit_code = [0]

    app = Gtk.Application(application_id=APP_ID)

    def on_activate(application):
        display = Gdk.Display.get_default()
        if display:
            data_home = os.environ.get("XDG_DATA_HOME") or os.path.join(os.path.expanduser("~"), ".local", "share")
            Gtk.IconTheme.get_for_display(display).add_search_path(os.path.join(data_home, "icons"))
        Gtk.Window.set_default_icon_name(APP_ID)
        win = Gtk.ApplicationWindow(application=application, title="RailControl")
        win.set_default_size(520, -1)
        win.set_resizable(False)

        box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=12)
        box.set_margin_top(18)
        box.set_margin_bottom(18)
        box.set_margin_start(20)
        box.set_margin_end(20)

        top_row = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=18)

        left_col = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=10)
        left_col.set_hexpand(True)

        header = Gtk.Label()
        header.set_markup("<span size='large' weight='bold'>RailControl l\u00e4uft!</span>")
        header.set_xalign(0)
        left_col.append(header)

        info = Gtk.Label()
        info.set_xalign(0)
        info.set_wrap(True)
        info.set_selectable(True)
        info.set_markup(
            f"<b>Dieser PC:</b> <a href='{LOCAL_URL}'>{LOCAL_URL}</a>\n"
            f"<b>Handy / Tablet (WLAN):</b> <a href='{LAN_URL}'>{LAN_URL}</a>\n\n"
            f"<b>Datenverzeichnis:</b>\n<tt>{GLib.markup_escape_text(CONFIG_DIR)}</tt>"
        )
        left_col.append(info)
        top_row.append(left_col)

        qr_pb = load_qr_pixbuf(LAN_URL, 128)
        if qr_pb is not None:
            qr_col = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=4)
            qr_col.set_valign(Gtk.Align.CENTER)
            tex = Gdk.Texture.new_for_pixbuf(qr_pb)
            pic = Gtk.Picture.new_for_paintable(tex)
            pic.set_size_request(128, 128)
            pic.set_can_shrink(False)
            qr_col.append(pic)
            qr_lbl = Gtk.Label()
            qr_lbl.set_markup("<span size='small' alpha='70%'>Handy-QR</span>")
            qr_col.append(qr_lbl)
            top_row.append(qr_col)

        box.append(top_row)

        if SERIAL_WARNING:
            warn = Gtk.Label()
            warn.set_xalign(0)
            warn.set_wrap(True)
            warn.set_markup(
                f"<span foreground='#f59e0b'>{GLib.markup_escape_text(SERIAL_WARNING)}</span>"
            )
            box.append(warn)

        btn_row = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=8)
        btn_row.set_margin_top(8)
        btn_row.set_halign(Gtk.Align.END)

        open_btn = Gtk.Button(label="Im Browser \u00f6ffnen")
        open_btn.connect("clicked", lambda _b: webbrowser.open(LOCAL_URL))
        btn_row.append(open_btn)

        restart_btn = Gtk.Button(label="Neu starten")
        def on_restart(_b):
            exit_code[0] = 43
            win.close()
        restart_btn.connect("clicked", on_restart)
        btn_row.append(restart_btn)

        if SERIAL_WARNING:
            usb_btn = Gtk.Button(label="USB-Rechte einrichten")
            def on_usb(_b):
                exit_code[0] = 42
                win.close()
            usb_btn.connect("clicked", on_usb)
            btn_row.append(usb_btn)

        quit_btn = Gtk.Button(label="RailControl beenden")
        quit_btn.add_css_class("destructive-action")
        quit_btn.connect("clicked", lambda _b: win.close())
        btn_row.append(quit_btn)

        box.append(btn_row)
        win.set_child(box)
        win.present()

    app.connect("activate", on_activate)
    app.run([])
    sys.exit(exit_code[0])


def run_gtk3():
    import gi
    gi.require_version("Gtk", "3.0")
    from gi.repository import GLib, Gtk

    GLib.set_application_name("RailControl")
    GLib.set_prgname("railcontrol")

    exit_code = [0]
    win = Gtk.Window(title="RailControl")
    win.set_wmclass("RailControl", "RailControl")
    win.set_border_width(18)
    win.set_resizable(False)
    if ICON_PATH and os.path.isfile(ICON_PATH):
        try:
            win.set_icon_from_file(ICON_PATH)
        except Exception:
            pass
    win.connect("destroy", Gtk.main_quit)

    box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=10)
    win.add(box)

    top_row = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=18)
    left_col = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=10)

    header = Gtk.Label()
    header.set_markup("<span size='large' weight='bold'>RailControl l\u00e4uft!</span>")
    header.set_xalign(0)
    left_col.pack_start(header, False, False, 0)

    info = Gtk.Label()
    info.set_xalign(0)
    info.set_line_wrap(True)
    info.set_markup(
        f"<b>Dieser PC:</b> <a href='{LOCAL_URL}'>{LOCAL_URL}</a>\n"
        f"<b>Handy / Tablet (WLAN):</b> <a href='{LAN_URL}'>{LAN_URL}</a>\n\n"
        f"<b>Datenverzeichnis:</b>\n<tt>{GLib.markup_escape_text(CONFIG_DIR)}</tt>"
    )
    left_col.pack_start(info, False, False, 0)
    top_row.pack_start(left_col, True, True, 0)

    qr_pb = load_qr_pixbuf(LAN_URL, 128)
    if qr_pb is not None:
        qr_col = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=4)
        img = Gtk.Image.new_from_pixbuf(qr_pb)
        qr_col.pack_start(img, False, False, 0)
        qr_lbl = Gtk.Label()
        qr_lbl.set_markup("<span size='small'>Handy-QR</span>")
        qr_col.pack_start(qr_lbl, False, False, 0)
        top_row.pack_end(qr_col, False, False, 0)

    box.pack_start(top_row, False, False, 0)

    if SERIAL_WARNING:
        warn = Gtk.Label()
        warn.set_xalign(0)
        warn.set_line_wrap(True)
        warn.set_markup(
            f"<span foreground='#f59e0b'>{GLib.markup_escape_text(SERIAL_WARNING)}</span>"
        )
        box.pack_start(warn, False, False, 0)

    btn_row = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=8)
    box.pack_start(btn_row, False, False, 6)

    open_btn = Gtk.Button(label="Im Browser \u00f6ffnen")
    open_btn.connect("clicked", lambda _b: webbrowser.open(LOCAL_URL))
    btn_row.pack_start(open_btn, False, False, 0)

    restart_btn = Gtk.Button(label="Neu starten")
    def on_restart(_b):
        exit_code[0] = 43
        win.destroy()
    restart_btn.connect("clicked", on_restart)
    btn_row.pack_start(restart_btn, False, False, 0)

    if SERIAL_WARNING:
        usb_btn = Gtk.Button(label="USB-Rechte einrichten")
        def on_usb(_b):
            exit_code[0] = 42
            win.destroy()
        usb_btn.connect("clicked", on_usb)
        btn_row.pack_start(usb_btn, False, False, 0)

    quit_btn = Gtk.Button(label="RailControl beenden")
    quit_btn.connect("clicked", lambda _b: win.destroy())
    btn_row.pack_end(quit_btn, False, False, 0)

    win.show_all()
    Gtk.main()
    sys.exit(exit_code[0])


def main():
    ensure_desktop_icon()
    for runner in (run_gtk4, run_gtk3):
        try:
            runner()
            return
        except Exception:
            continue
    sys.exit(99)


if __name__ == "__main__":
    main()
