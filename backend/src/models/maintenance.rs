use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use chrono::{DateTime, Utc, NaiveDate};

#[derive(Debug, Serialize, FromRow)]
pub struct MaintenanceLog {
    pub id: String,
    pub asset_id: String,
    pub title: String,
    pub description: Option<String>,
    pub cost: Option<f64>,
    pub performed_at: NaiveDate,
    pub next_maintenance_at: Option<NaiveDate>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateMaintenanceRequest {
    pub asset_id: String,
    pub title: String,
    pub description: Option<String>,
    pub cost: Option<f64>,
    pub performed_at: NaiveDate,
    pub next_maintenance_at: Option<NaiveDate>,
}
