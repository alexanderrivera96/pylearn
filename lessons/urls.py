from django.urls import path
from . import views

app_name = 'lessons'

urlpatterns = [
    path('', views.chapter_list, name='chapter_list'),
    path('<slug:chapter_slug>/', views.chapter_detail, name='chapter_detail'),
]
