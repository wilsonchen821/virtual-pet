use tauri::WebviewWindow;
use sysinfo::System;
use std::fs;
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize, Clone)]
struct ChatMessage {
    role: String,
    content: String,
}

#[derive(Debug, Serialize)]
struct OpenAiChatRequest {
    model: String,
    messages: Vec<ChatMessage>,
    temperature: f32,
    max_tokens: u16,
}

#[derive(Debug, Deserialize)]
struct OpenAiChatResponse {
    choices: Vec<OpenAiChoice>,
}

#[derive(Debug, Deserialize)]
struct OpenAiChoice {
    message: ChatMessage,
}

#[derive(Debug, Deserialize)]
struct OpenAiErrorResponse {
    error: Option<OpenAiError>,
}

#[derive(Debug, Deserialize)]
struct OpenAiError {
    message: String,
}

#[tauri::command]
async fn start_dragging(window: WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

#[tauri::command]
async fn set_window_position(window: WebviewWindow, x: i32, y: i32) -> Result<(), String> {
    window
        .set_position(tauri::Position::Physical(tauri::PhysicalPosition { x, y }))
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn get_window_position(window: WebviewWindow) -> Result<(i32, i32), String> {
    let position = window.outer_position().map_err(|e| e.to_string())?;
    Ok((position.x, position.y))
}

#[tauri::command]
async fn get_screen_size(window: WebviewWindow) -> Result<(u32, u32), String> {
    let monitor = window
        .current_monitor()
        .map_err(|e| e.to_string())?
        .ok_or("No monitor found")?;
    let size = monitor.size();
    Ok((size.width, size.height))
}

#[tauri::command]
async fn set_window_size(window: WebviewWindow, width: f64, height: f64) -> Result<(), String> {
    window
        .set_size(tauri::Size::Physical(tauri::PhysicalSize { width: width as u32, height: height as u32 }))
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn set_always_on_top(window: WebviewWindow, always_on_top: bool) -> Result<(), String> {
    window
        .set_always_on_top(always_on_top)
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn bring_to_front(window: WebviewWindow) -> Result<(), String> {
    window.set_focus().map_err(|e| e.to_string())
}

#[tauri::command]
async fn set_ignore_cursor_events(window: WebviewWindow, ignore: bool) -> Result<(), String> {
    window
        .set_ignore_cursor_events(ignore)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn get_system_stats() -> (f32, f32, f32) {
    let mut sys = System::new_all();
    sys.refresh_all();

    // CPU usage (average across all cores)
    let cpu_usage = sys.global_cpu_info().cpu_usage();

    // Memory usage percentage
    let total_mem = sys.total_memory() as f32;
    let used_mem = sys.used_memory() as f32;
    let memory_usage = (used_mem / total_mem) * 100.0;

    // Free memory percentage
    let free_memory = 100.0 - memory_usage;

    (cpu_usage, memory_usage, free_memory)
}

#[tauri::command]
async fn speak(text: String) -> Result<(), String> {
    // Use system TTS via shell command on macOS
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("say")
            .arg("-v")
            .arg("Junior") // A fun voice
            .arg(&text)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
async fn read_image_file(path: String) -> Result<String, String> {
    let bytes = fs::read(&path)
        .map_err(|e| format!("Failed to read file: {}", e))?;
    Ok(base64::Engine::encode(&base64::engine::general_purpose::STANDARD, &bytes))
}

#[tauri::command]
fn get_file_extension(path: String) -> Result<String, String> {
    std::path::Path::new(&path)
        .extension()
        .and_then(|ext| ext.to_str())
        .map(|s| s.to_lowercase())
        .ok_or_else(|| "No file extension found".to_string())
}

#[tauri::command]
async fn chat_with_pet(
    pet_name: String,
    species: String,
    personality: String,
    mood: String,
    hunger: u8,
    happiness: u8,
    energy: u8,
    api_key: Option<String>,
    model: Option<String>,
    base_url: Option<String>,
    messages: Vec<ChatMessage>,
) -> Result<String, String> {
    let api_key = api_key
        .filter(|value| !value.trim().is_empty())
        .or_else(|| std::env::var("OPENAI_API_KEY").ok())
        .ok_or_else(|| "Missing API key. Add one in Settings or set OPENAI_API_KEY before launching the app.".to_string())?;
    let model = model
        .filter(|value| !value.trim().is_empty())
        .or_else(|| std::env::var("OPENAI_MODEL").ok())
        .unwrap_or_else(|| "gpt-4o-mini".to_string());
    let base_url = base_url
        .filter(|value| !value.trim().is_empty())
        .or_else(|| std::env::var("OPENAI_BASE_URL").ok())
        .unwrap_or_else(|| "https://api.openai.com/v1".to_string())
        .trim_end_matches('/')
        .to_string();

    let mut prompt_messages = vec![ChatMessage {
        role: "system".to_string(),
        content: format!(
            "You are {pet_name}, a virtual desktop pet. Species: {species}. Personality: {personality}. Current mood: {mood}. Stats: hunger/fullness {hunger}%, happiness {happiness}%, energy {energy}%. Reply as the pet in a warm, playful, concise way. Keep replies under 70 words. Do not claim to perform real-world actions. If the user asks for medical, legal, financial, or dangerous advice, be gentle and tell them you are only a companion pet."
        ),
    }];

    let start = messages.len().saturating_sub(12);
    prompt_messages.extend(messages[start..].iter().cloned());

    let request = OpenAiChatRequest {
        model,
        messages: prompt_messages,
        temperature: 0.8,
        max_tokens: 140,
    };

    let client = reqwest::Client::new();
    let response = client
        .post(format!("{base_url}/chat/completions"))
        .bearer_auth(api_key)
        .json(&request)
        .send()
        .await
        .map_err(|err| format!("Could not reach the LLM provider: {err}"))?;

    let status = response.status();
    if !status.is_success() {
        let error_text = response.text().await.unwrap_or_default();
        if let Ok(error) = serde_json::from_str::<OpenAiErrorResponse>(&error_text) {
            if let Some(error) = error.error {
                return Err(error.message);
            }
        }
        return Err(format!("LLM request failed with status {status}."));
    }

    let completion = response
        .json::<OpenAiChatResponse>()
        .await
        .map_err(|err| format!("Could not read the LLM response: {err}"))?;

    completion
        .choices
        .first()
        .map(|choice| choice.message.content.trim().to_string())
        .filter(|content| !content.is_empty())
        .ok_or_else(|| "The LLM response was empty.".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--flag1", "--flag2"]),
        ))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            start_dragging,
            set_window_position,
            get_window_position,
            get_screen_size,
            set_window_size,
            set_always_on_top,
            bring_to_front,
            set_ignore_cursor_events,
            get_system_stats,
            speak,
            read_image_file,
            get_file_extension,
            chat_with_pet
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
