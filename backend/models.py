from sqlalchemy import Index, func, text
from sqlmodel import Field, SQLModel


class Category(SQLModel, table=True):
    __tablename__ = "categories"
    __table_args__ = (Index("uq_categories_name_lower", func.lower(text("name")), unique=True),)

    id: int | None = Field(  # noqa: A003
        default=None,
        primary_key=True,
    )
    name: str = Field(max_length=255, nullable=False)


class Product(SQLModel, table=True):
    __tablename__ = "products"
    __table_args__ = (
        Index(
            "uq_products_category_name_lower", "category_id", func.lower(text("name")), unique=True
        ),
    )

    id: int | None = Field(  # noqa: A003
        default=None,
        primary_key=True,
    )
    name: str = Field(max_length=255, nullable=False)
    price: int = Field(ge=0, description="Price in the smallest currency unit")
    category_id: int = Field(index=True, foreign_key="categories.id", ondelete="RESTRICT")
