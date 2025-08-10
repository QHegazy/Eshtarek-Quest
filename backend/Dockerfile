FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        postgresql-client \
        build-essential \
        libpq-dev \
        netcat-traditional \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

COPY . /app/
RUN chmod -R 755 /app

EXPOSE 8000

CMD sh -c "\
  echo 'Waiting for database...' && \
  until nc -z \"$DB_HOST\" \"$DB_PORT\"; do \
    sleep 0.5; \
  done && \
  echo 'Database is up!' && \
  python manage.py migrate && \
  python manage.py runserver 0.0.0.0:8000"