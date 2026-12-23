"""Authentication and user Pydantic schemas."""

from datetime import datetime
import re

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserRegisterRequest(BaseModel):
    """Input payload for user registration."""

    name: str = Field(..., min_length=2, max_length=120, examples=["Aarav Sharma"])
    email: EmailStr = Field(..., examples=["aarav@example.com"])
    password: str = Field(..., min_length=8, max_length=72, examples=["StudyPass123"])

    @field_validator("name")
    @classmethod
    def clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Name must contain at least 2 non-space characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password cannot exceed 72 UTF-8 bytes.")
        if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
            raise ValueError("Password must include at least one letter and one number.")
        return value


class UserLoginRequest(BaseModel):
    """Input payload for user login."""

    email: EmailStr = Field(..., examples=["aarav@example.com"])
    password: str = Field(..., min_length=1, max_length=72, examples=["StudyPass123"])

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class UserResponse(BaseModel):
    """Public user profile returned by the API (never includes password_hash)."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    created_at: datetime


class AuthTokenResponse(BaseModel):
    """JWT token response returned after successful login or registration."""

    access_token: str
    token_type: str = "bearer"
    expires_in_minutes: int
    user: UserResponse
