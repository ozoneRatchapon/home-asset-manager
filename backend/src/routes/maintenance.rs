use axum::{extract::{State, Path}, Json};
use crate::AppState;
use crate::errors::AppResult;
use crate::models::maintenance::{MaintenanceLog, CreateMaintenanceRequest};
use crate::utils::auth::Claims;

pub async fn list_maintenance(
    State(state): State<AppState>,
    claims: Claims,
    Path(asset_id): Path<String>,
) -> AppResult<Json<Vec<MaintenanceLog>>> {
    let logs = sqlx::query_as::<sqlx::Sqlite, MaintenanceLog>(
        r#"
        SELECT m.* FROM maintenance_logs m
        JOIN assets a ON m.asset_id = a.id
        WHERE m.asset_id = ? AND a.user_id = ?
        ORDER BY m.performed_at DESC
        "#
    )
    .bind(&asset_id)
    .bind(&claims.sub)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(logs))
}

pub async fn create_maintenance(
    State(state): State<AppState>,
    claims: Claims,
    Json(payload): Json<CreateMaintenanceRequest>,
) -> AppResult<Json<MaintenanceLog>> {
    // Verify the asset belongs to this user
    let asset_exists: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM assets WHERE id = ? AND user_id = ?)"
    )
    .bind(&payload.asset_id)
    .bind(&claims.sub)
    .fetch_one(&state.db)
    .await?;

    if !asset_exists {
        return Err(crate::errors::AppError::Unauthorized);
    }

    let log = sqlx::query_as::<sqlx::Sqlite, MaintenanceLog>(
        r#"
        INSERT INTO maintenance_logs (id, asset_id, title, description, cost, performed_at, next_maintenance_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        RETURNING *
        "#
    )
    .bind(uuid::Uuid::new_v4().to_string())
    .bind(&payload.asset_id)
    .bind(&payload.title)
    .bind(&payload.description)
    .bind(payload.cost)
    .bind(payload.performed_at)
    .bind(payload.next_maintenance_at)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(log))
}
