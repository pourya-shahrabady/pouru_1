from django.db import models
from django.contrib.auth.models import AbstractUser


class RegisterModel(AbstractUser):
    SKILL_LEVEL = (
        ("beginner", "مبتدی — تازه شروع کرده‌ام"),
        ("intermediate", "متوسط — با پایتون آشنا هستم"),
        ("advanced", "پیشرفته — پروژه ساخته‌ام"),

    )
    GENDER_CHOICES = (
        ('male', 'آقا'),
        ('female', 'خانم'),
        ('other', 'ترجیح می‌دهم نگویم'),
    )

    full_name = models.CharField(max_length=100, verbose_name='full name')
    email = models.EmailField(verbose_name='email address', unique=True)
    phone = models.CharField(max_length=100, verbose_name='phone number', unique=True)
    gender = models.CharField(max_length=10, verbose_name='gender', choices=GENDER_CHOICES)
    skill_level = models.CharField(max_length=20, verbose_name='skill level', choices=SKILL_LEVEL)

# Create your models here.
