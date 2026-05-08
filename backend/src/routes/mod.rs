pub mod auth;
pub mod categories;
pub mod assets;
pub mod stats;
pub mod maintenance;

use axum::{routing::{get, post, delete}, Router};
use crate::AppState;

pub fn create_router() -> Router<AppState> {
    Router::new()
        .route("/auth/register", post(auth::register))
        .route("/auth/login", post(auth::login))
        .route("/categories", get(categories::list_categories).post(categories::create_category))
        .route("/categories/{id}", delete(categories::delete_category))
        .route("/assets", get(assets::list_assets).post(assets::create_asset))
        .route("/assets/{id}", delete(assets::delete_asset))
        .route("/stats", get(stats::get_stats))
        .route("/maintenance/{asset_id}", get(maintenance::list_maintenance))  // ✅ เพิ่ม
        .route("/maintenance", post(maintenance::create_maintenance))
}
