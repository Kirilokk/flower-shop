from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class CategoryRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)


class ProductRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    price: int = Field(ge=0)
    category_id: int


class ProductUpdateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    price: int = Field(ge=0)
