from django.urls import path
from . import views

urlpatterns = [
    path('api/auth/login/', views.login),
    path('api/auth/register/', views.register),
    path('api/complaints/', views.complaints),
    path('api/complaints/<int:pk>/', views.complaint_detail),
    path('api/create-sample-data/', views.create_sample_data),
]