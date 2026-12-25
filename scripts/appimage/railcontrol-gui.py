#!/usr/bin/env python3
"""
Native Status-Fenster fuer das RailControl-AppImage.
Zeigt sich in Taskleiste / Alt+Tab sauber als "RailControl" (nicht als "zenity").
Unterstuetzt GTK4 -> GTK3 -> Tkinter.
Exit-Codes:
  0  = RailControl beenden
  42 = "USB-Rechte einrichten" gewaehlt
"""
import os
import sys
import webbrowser

LOCAL_URL = os.environ.get("RC_LOCAL_URL", "http://localhost:8082")
LAN_URL = os.environ.get("RC_LAN_URL", LOCAL_URL)
CONFIG_DIR = os.environ.get("RC_CONFIG_DIR", "")
SERIAL_WARNING = os.environ.get("RC_SERIAL_WARNING", "")
ICON_PATH = os.environ.get("RC_ICON_PATH", "")


def run_gtk4():
    import gi
    gi.require_version("Gtk", "4.0")
    from gi.repository import GLib, Gtk

    GLib.set_application_name("RailControl")
    GLib.set_prgname("railcontrol")

    exit_code = [0]

    app = Gtk.Application(application_id="org.railcontrol.RailControl")

    def on_activate(application):
        win = Gtk.ApplicationWindow(application=application, title="RailControl")
        win.set_default_size(460, -1)
        win.set_resizable(False)

        box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=12)
        box.set_margin_top(18)
        box.set_margin_bottom(18)
        box.set_margin_start(20)
        box.set_margin_end(20)

        header = Gtk.Label()
        header.set_markup("<span size='large' weight='bold'>RailControl l\u00e4uft!</span>")
        header.set_xalign(0)
        box.append(header)

        info = Gtk.Label()
        info.set_xalign(0)
        info.set_wrap(True)
        info.set_selectable(True)
        info.set_markup(
            f"<b>Dieser PC:</b> <a href='{LOCAL_URL}'>{LOCAL_URL}</a>\n"
            f"<b>Handy / Tablet (WLAN):</b> <a href='{LAN_URL}'>{LAN_URL}</a>\n\n"
            f"<b>Datenverzeichnis:</b>\n<tt>{GLib.markup_escape_text(CONFIG_DIR)}</tt>"
        )
        box.append(info)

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

    header = Gtk.Label()
    header.set_markup("<span size='large' weight='bold'>RailControl l\u00e4uft!</span>")
    header.set_xalign(0)
    box.pack_start(header, False, False, 0)

    info = Gtk.Label()
    info.set_xalign(0)
    info.set_line_wrap(True)
    info.set_markup(
        f"<b>Dieser PC:</b> <a href='{LOCAL_URL}'>{LOCAL_URL}</a>\n"
        f"<b>Handy / Tablet (WLAN):</b> <a href='{LAN_URL}'>{LAN_URL}</a>\n\n"
        f"<b>Datenverzeichnis:</b>\n<tt>{GLib.markup_escape_text(CONFIG_DIR)}</tt>"
    )
    box.pack_start(info, False, False, 0)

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
    for runner in (run_gtk4, run_gtk3):
        try:
            runner()
            return
        except Exception:
            continue
    sys.exit(99)


if __name__ == "__main__":
    main()
