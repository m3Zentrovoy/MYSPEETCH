use tauri::{Manager, Emitter};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

/// Write text to macOS clipboard and simulate Cmd+V via AppleScript.
/// Falls back silently if AppleScript is unavailable.
#[tauri::command]
async fn paste_text(text: String) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        use std::process::Command;
        // AppleScript: set clipboard then keystroke Cmd+V in frontmost app
        let script = format!(
            r#"set the clipboard to "{escaped}"
delay 0.05
tell application "System Events" to keystroke "v" using command down"#,
            escaped = text.replace('\\', "\\\\").replace('"', "\\\"").replace('\n', "\\n")
        );
        Command::new("osascript")
            .arg("-e")
            .arg(&script)
            .output()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

/// Show the main window (called from tray)
#[tauri::command]
fn show_window(app: tauri::AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.show();
        let _ = win.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec![]),
        ))
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    // Alt+Space → toggle recording
                    let toggle = Shortcut::new(Some(Modifiers::ALT), Code::Space);
                    // Ctrl+Shift+Space → toggle recording (browser-safe alias)
                    let toggle2 = Shortcut::new(
                        Some(Modifiers::CONTROL | Modifiers::SHIFT),
                        Code::Space,
                    );
                    if shortcut == &toggle || shortcut == &toggle2 {
                        let _ = app.emit("toggle-recording", ());
                    }
                })
                .build(),
        )
        .setup(|app| {
            // Register global hotkeys
            let handle = app.handle();
            handle.global_shortcut().register(
                Shortcut::new(Some(Modifiers::ALT), Code::Space),
            )?;

            // Tray icon
            #[cfg(target_os = "macos")]
            {
                use tauri::tray::{TrayIconBuilder, TrayIconEvent};
                TrayIconBuilder::new()
                    .icon(app.default_window_icon().unwrap().clone())
                    .tooltip("MYSPEETCH")
                    .on_tray_icon_event(|tray, event| {
                        if let TrayIconEvent::Click { .. } = event {
                            let app = tray.app_handle();
                            if let Some(win) = app.get_webview_window("main") {
                                if win.is_visible().unwrap_or(false) {
                                    let _ = win.hide();
                                } else {
                                    let _ = win.show();
                                    let _ = win.set_focus();
                                }
                            }
                        }
                    })
                    .build(app)?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![paste_text, show_window])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
