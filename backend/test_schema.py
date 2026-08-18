from app.schemas.user import UserCreate


user = UserCreate(
    email="dheer@example.com",
    username="dheer",
    password="testpassword123"
)


print(user)
print(user.email)
print(user.username)