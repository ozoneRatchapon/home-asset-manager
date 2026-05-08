use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use chrono::{DateTime, Utc, NaiveDate};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum AssetStatus {
    Active,
    Broken,
    Repairing,
    Retired,
}

impl AssetStatus {
    #[allow(dead_code)]
    pub fn as_str(&self) -> &'static str {
        match self {
            AssetStatus::Active => "active",
            AssetStatus::Broken => "broken",
            AssetStatus::Repairing => "repairing",
            AssetStatus::Retired => "retired",
        }
    }

    #[allow(dead_code)]
    pub fn from_str(s: &str) -> Option<Self> {
        match s {
            "active" => Some(AssetStatus::Active),
            "broken" => Some(AssetStatus::Broken),
            "repairing" => Some(AssetStatus::Repairing),
            "retired" => Some(AssetStatus::Retired),
            _ => None,
        }
    }
}

impl Default for AssetStatus {
    fn default() -> Self {
        AssetStatus::Active
    }
}

#[derive(Debug, Serialize, FromRow)]
pub struct Asset {
    pub id: String,
    pub user_id: String,
    pub category_id: Option<String>,
    pub name: String,
    pub description: Option<String>,
    pub brand: Option<String>,
    pub model: Option<String>,
    pub serial_number: Option<String>,
    pub price: Option<f64>,
    pub purchased_at: Option<NaiveDate>,
    pub warranty_expires_at: Option<NaiveDate>,
    pub status: String,
    pub location: Option<String>,
    pub image_url: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

impl Asset {
    #[allow(dead_code)]
    pub fn get_status(&self) -> AssetStatus {
        AssetStatus::from_str(&self.status).unwrap_or(AssetStatus::Active)
    }
}

#[derive(Debug, Deserialize)]
pub struct CreateAssetRequest {
    pub category_id: Option<String>,
    pub name: String,
    pub description: Option<String>,
    pub brand: Option<String>,
    pub model: Option<String>,
    pub serial_number: Option<String>,
    pub price: Option<f64>,
    pub purchased_at: Option<NaiveDate>,
    pub warranty_expires_at: Option<NaiveDate>,
    pub status: Option<AssetStatus>,
    pub location: Option<String>,
    pub image_url: Option<String>,
}
