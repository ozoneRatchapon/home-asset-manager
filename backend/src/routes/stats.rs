use axum::{extract::State, Json};
use serde::Serialize;
use crate::AppState;
use crate::errors::AppResult;
use crate::utils::auth::Claims;

#[derive(Debug, Serialize)]
pub struct DashboardStats {
    pub total_assets: i64,
    pub total_value: f64,
    pub active_count: i64,
    pub broken_count: i64,
    pub repairing_count: i64,
    pub category_breakdown: Vec<CategoryStat>,
    pub recent_assets: Vec<RecentAsset>,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct CategoryStat {
    pub category_name: String,
    pub count: i64,
    pub total_value: f64,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct RecentAsset {
    pub id: String,
    pub name: String,
    pub price: Option<f64>,
    pub status: String,
    pub created_at: chrono::DateTime<chrono::Utc>,
}

pub async fn get_stats(
    State(state): State<AppState>,
    claims: Claims,
) -> AppResult<Json<DashboardStats>> {
    let user_id = claims.sub.to_string();

    let total_assets: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM assets WHERE user_id = ?"
    )
    .bind(&user_id)
    .fetch_one(&state.db)
    .await?;

    let total_value: f64 = sqlx::query_scalar(
        "SELECT CAST(COALESCE(SUM(price), 0.0) AS REAL) FROM assets WHERE user_id = ?"
    )
    .bind(&user_id)
    .fetch_one(&state.db)
    .await?;

    let active_count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM assets WHERE user_id = ? AND status = 'active'"
    )
    .bind(&user_id).fetch_one(&state.db).await?;

    let broken_count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM assets WHERE user_id = ? AND status = 'broken'"
    )
    .bind(&user_id).fetch_one(&state.db).await?;

    let repairing_count: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM assets WHERE user_id = ? AND status = 'repairing'"
    )
    .bind(&user_id).fetch_one(&state.db).await?;

    let category_breakdown = sqlx::query_as::<sqlx::Sqlite, CategoryStat>(
        r#"
        SELECT
            COALESCE(c.name, 'ไม่มีหมวดหมู่') as category_name,
            COUNT(a.id) as count,
            COALESCE(CAST(SUM(a.price) AS REAL), 0.0) as total_value
        FROM assets a
        LEFT JOIN categories c ON a.category_id = c.id
        WHERE a.user_id = ?
        GROUP BY c.name
        ORDER BY count DESC
        "#
    )
    .bind(&user_id)
    .fetch_all(&state.db)
    .await?;

    let recent_assets = sqlx::query_as::<sqlx::Sqlite, RecentAsset>(
        r#"
        SELECT id, name, price, status, created_at
        FROM assets WHERE user_id = ?
        ORDER BY created_at DESC LIMIT 5
        "#
    )
    .bind(&user_id)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(DashboardStats {
        total_assets,
        total_value,
        active_count,
        broken_count,
        repairing_count,
        category_breakdown,
        recent_assets,
    }))
}
