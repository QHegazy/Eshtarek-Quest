#!/bin/bash
set -e

# Wait for DB
echo "Waiting for database..."
while ! nc -z $DB_HOST $DB_PORT; do
  sleep 0.5
done
echo "Database is up!"

# Run migrations
python manage.py makemigrations --noinput
python manage.py migrate --noinput

# Create superuser if not exists
python manage.py shell <<EOF
import os
from django.contrib.auth import get_user_model
User = get_user_model()

username = os.environ.get("DJANGO_SUPERUSER_USERNAME", "admin")
email = os.environ.get("DJANGO_SUPERUSER_EMAIL", "admin@example.com")
password = os.environ.get("DJANGO_SUPERUSER_PASSWORD", "adminpass")

if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username, email, password)
    print(f"✅ Superuser created: {username} / {password}")
else:
    print(f"ℹ️ Superuser '{username}' already exists.")
EOF

# Start server
exec "$@"