
---

# 📦 Bloomi Website – Backend API

Backend API built with:

* Django
* Django REST framework
* djangorestframework-simplejwt
* drf-yasg

---

# 🚀 Getting Started

## 1️⃣ Clone the Repository

```bash
git clone <your-repo-url>
cd <project-folder>
```

---

## 2️⃣ Create Virtual Environment

### Mac / Linux

```bash
python3 -m venv venv
source venv/bin/activate
```

### Windows

```bash
python -m venv venv
venv\Scripts\activate
```

---

## 3️⃣ Install Dependencies

```bash
pip install -r requirements.txt
```

If `requirements.txt` does not exist:

```bash
pip install django djangorestframework djangorestframework-simplejwt drf-yasg django-allauth django-crispy-forms crispy-bootstrap5
```

---

## 4️⃣ Environment Variables

Create a `.env` file in the root directory:

```
DEBUG=True
SECRET_KEY=your-secret-key
ALLOWED_HOSTS=127.0.0.1,localhost
```

Make sure your `settings.py` loads environment variables properly.

---

## 5️⃣ Run Migrations

```bash
python manage.py migrate
```

---

## 6️⃣ Create Superuser

```bash
python manage.py createsuperuser
```

Follow the prompts.

---

## 7️⃣ Run Development Server

```bash
python manage.py runserver
```

Server will run at:

```
http://127.0.0.1:8000/
```

---

# 🔐 Authentication (JWT)

This project uses JWT authentication via SimpleJWT.

## Obtain Access Token

```
POST /api/token/
```

Body:

```json
{
  "username": "your_username",
  "password": "your_password"
}
```

Response:

```json
{
  "access": "your_access_token",
  "refresh": "your_refresh_token"
}
```

## Refresh Token

```
POST /api/token/refresh/
```

---

# 📚 API Documentation

API documentation is auto-generated using drf-yasg.

## 🔎 Swagger UI

Accessible at:

```
http://127.0.0.1:8000/swagger/
```

Interactive documentation where you can:

* View endpoints
* Test API requests
* Authorize using JWT

To authorize:

1. Click **Authorize**
2. Enter:

```
Bearer <your_access_token>
```

---

## 📘 ReDoc

Accessible at:

```
http://127.0.0.1:8000/redoc/
```

ReDoc provides a clean, structured API reference.

---

# 🗂 Project Structure

```
project/
│
├── apps/
├── config/
├── manage.py
├── requirements.txt
└── README.md
```

---

# ⚙️ Installed Apps

* Django
* Django REST Framework
* SimpleJWT
* drf-yasg
* django-allauth
* crispy-forms

---

# 🧪 Running Tests

```bash
python manage.py test
```

---

# 🏗 Production Notes

Before deploying:

* Set `DEBUG=False`
* Configure proper `ALLOWED_HOSTS`
* Use a production database (PostgreSQL recommended)
* Set secure `SECRET_KEY`
* Configure CORS if frontend is separate
* Use HTTPS

---

# 👨‍💻 Developer Notes

If you encounter:

```
ModuleNotFoundError: No module named 'package_name'
```

Run:

```bash
pip install -r requirements.txt
```

---

