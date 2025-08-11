from django.conf import settings
from datetime import datetime, timedelta

def set_refresh_token_cookie(response, refresh_token):
    cookie_name = getattr(settings, 'JWT_AUTH_REFRESH_COOKIE', 'refresh_token')
    cookie_secure = getattr(settings, 'JWT_AUTH_SECURE', False)
    cookie_http_only = getattr(settings, 'JWT_AUTH_HTTPONLY', True)
    cookie_samesite = getattr(settings, 'JWT_AUTH_SAMESITE', 'Lax')
    refresh_token_expiry = getattr(settings, 'REFRESH_TOKEN_LIFETIME', timedelta(days=7))
    
    response.set_cookie(
        key=cookie_name,
        value=refresh_token,
        expires=datetime.now(datetime.timezone.utc) + refresh_token_expiry,
        secure=cookie_secure,
        httponly=cookie_http_only,
        samesite=cookie_samesite,
        path='/api/v1/auth/refresh/'
    )
    return response