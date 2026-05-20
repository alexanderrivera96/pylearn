from django.urls import path
from . import views

app_name = 'exercises'

urlpatterns = [
    path('<slug:chapter_slug>/<str:exercise_id>/', views.exercise_detail, name='exercise_detail'),
]
