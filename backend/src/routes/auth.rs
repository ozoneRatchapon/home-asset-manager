use axum::{extract::State, Json};
use validator::Validate;
use crate::AppState;
use crate::errors::{AppError, AppResult};
use crate::models::user::{AuthResponse, LoginRequest, RegisterRequest, User};
use crate::utils::auth::{create_token, hash_password, verify_password};

pub async fn register(
    State(state): State<AppState>,
    Json(payload): Json<RegisterRequest>,
) -> AppResult<Json<AuthResponse>> {
    payload.validate().map_err(|e| AppError::BadRequest(e.to_string()))?;

    let hashed = hash_password(&payload.password)?;

    let user = sqlx::query_as::<sqlx::Sqlite, User>(
        "INSERT INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?) RETURNING *"
    )
    .bind(uuid::Uuid::new_v4().to_string())
    .bind(&payload.name)
    .bind(&payload.email)
    .bind(&hashed)
    .fetch_one(&state.db)
    .await?;

    let token = create_token(user.id.clone(), &state.config.jwt_secret)?;

    Ok(Json(AuthResponse { user, token }))
}

pub async fn login(
    State(state): State<AppState>,
    Json(payload): Json<LoginRequest>,
) -> AppResult<Json<AuthResponse>> {
    payload.validate().map_err(|e| AppError::BadRequest(e.to_string()))?;

    let user = sqlx::query_as::<sqlx::Sqlite, User>("SELECT * FROM users WHERE email = ?")
        .bind(&payload.email)
        .fetch_optional(&state.db)
        .await?
        .ok_or(AppError::Unauthorized)?;

    verify_password(&payload.password, &user.password_hash)?;

    let token = create_token(user.id.clone(), &state.config.jwt_secret)?;

    Ok(Json(AuthResponse { user, token }))
}
