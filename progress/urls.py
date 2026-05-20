from django.urls import path
from . import views

app_name = 'progress'

urlpatterns = [
    path('', views.progress_summary, name='summary'),
    path('mark-complete/', views.mark_complete, name='mark_complete'),
    path('api/<slug:chapter_slug>/', views.chapter_progress_api, name='chapter_api'),
]
