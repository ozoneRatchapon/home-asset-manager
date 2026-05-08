use axum::{extract::{State, Path}, Json};
use crate::AppState;
use crate::errors::AppResult;
use crate::models::asset::{Asset, CreateAssetRequest};
use crate::utils::auth::Claims;

pub async fn list_assets(
    State(state): State<AppState>,
    claims: Claims,
) -> AppResult<Json<Vec<Asset>>> {
    let assets = sqlx::query_as::<sqlx::Sqlite, Asset>(
        "SELECT * FROM assets WHERE user_id = ? ORDER BY created_at DESC"
    )
    .bind(&claims.sub)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(assets))
}

pub async fn create_asset(
    State(state): State<AppState>,
    claims: Claims,
    Json(payload): Json<CreateAssetRequest>,
) -> AppResult<Json<Asset>> {
    let status_str = payload.status.unwrap_or_default().as_str().to_string();

    let asset = sqlx::query_as::<sqlx::Sqlite, Asset>(
        r#"
        INSERT INTO assets
        (id, user_id, category_id, name, description, brand, model, serial_number, price, purchased_at, warranty_expires_at, status, location, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
        "#
    )
    .bind(uuid::Uuid::new_v4().to_string())
    .bind(&claims.sub)
    .bind(&payload.category_id)
    .bind(&payload.name)
    .bind(&payload.description)
    .bind(&payload.brand)
    .bind(&payload.model)
    .bind(&payload.serial_number)
    .bind(payload.price)
    .bind(payload.purchased_at)
    .bind(payload.warranty_expires_at)
    .bind(&status_str)
    .bind(&payload.location)
    .bind(&payload.image_url)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(asset))
}

pub async fn delete_asset(
    State(state): State<AppState>,
    claims: Claims,
    Path(id): Path<String>,
) -> AppResult<axum::http::StatusCode> {
    sqlx::query("DELETE FROM assets WHERE id = ? AND user_id = ?")
        .bind(&id)
        .bind(&claims.sub)
        .execute(&state.db)
        .await?;

    Ok(axum::http::StatusCode::NO_CONTENT)
}
