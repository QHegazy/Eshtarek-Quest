#!/bin/bash
python manage.py makemigrations --noinput
python manage.py migrate --noinput

# Create superuser if it doesn't exist
python manage.py shell <<EOF
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username="admin").exists():
    User.objects.create_superuser("admin", "admin@example.com", "adminpass")
    print("Superuser created.")
else:
    print("Superuser already exists.")
EOF