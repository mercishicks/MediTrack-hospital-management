from django.contrib import admin
from django.urls import path, include
from rest_framework.authtoken.views import obtain_auth_token

urlpatterns = [
    path('admin/', admin.site.urls),

    # MediTrack API
    path('api/', include('api.urls')),

    # User authentication
    path('api/login/', obtain_auth_token, name='api_login'),

    # REST framework authentication
    path('api-auth/', include('rest_framework.urls')),
]