import os

# Налаштування читаються під час імпорту модулів проєкту, тому тестові значення
# виставляємо раніше за будь-які імпорти. Змінні середовища мають вищий пріоритет за .env,
# тож тести не залежать від реального .env і не торкаються справжніх секретів.
os.environ["DB_URL"] = "postgresql+psycopg://test:test@localhost:5432/test"
os.environ["JWT__SECRET_KEY"] = "test-secret-" + "x" * 52
os.environ["JWT__ADMIN_PASSWORD_HASH"] = "not-used-in-unit-tests"
os.environ["CORS_ORIGINS"] = '["http://localhost:5173"]'
