use axum::{extract::State, Json};
use crate::AppState;
use crate::errors::AppResult;
use crate::models::category::{Category, CreateCategoryRequest};
use crate::utils::auth::Claims;

pub async fn list_categories(
    State(state): State<AppState>,
    claims: Claims,
) -> AppResult<Json<Vec<Category>>> {
    let categories = sqlx::query_as::<sqlx::Sqlite, Category>(
        "SELECT * FROM categories WHERE user_id = ? ORDER BY name ASC"
    )
    .bind(&claims.sub)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(categories))
}

pub async fn create_category(
    State(state): State<AppState>,
    claims: Claims,
    Json(payload): Json<CreateCategoryRequest>,
) -> AppResult<Json<Category>> {
    let category = sqlx::query_as::<sqlx::Sqlite, Category>(
        "INSERT INTO categories (id, user_id, name, icon, color) VALUES (?, ?, ?, ?, ?) RETURNING *"
    )
    .bind(uuid::Uuid::new_v4().to_string())
    .bind(&claims.sub)
    .bind(&payload.name)
    .bind(&payload.icon)
    .bind(&payload.color)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(category))
}

pub async fn delete_category(
    State(state): State<AppState>,
    claims: Claims,
    axum::extract::Path(id): axum::extract::Path<String>,
) -> AppResult<axum::http::StatusCode> {
    sqlx::query("DELETE FROM categories WHERE id = ? AND user_id = ?")
        .bind(&id)
        .bind(&claims.sub)
        .execute(&state.db)
        .await?;

    Ok(axum::http::StatusCode::NO_CONTENT)
}
