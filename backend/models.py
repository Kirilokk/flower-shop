from sqlmodel import Field, SQLModel


class Category(SQLModel, table=True):
    __tablename__ = "categories"

    id: int | None = Field(  # noqa: A003
        default=None,
        primary_key=True,
    )
    name: str = Field(max_length=255, nullable=False)
