from django.shortcuts import render, redirect
from django.views import View
from .models import RegisterModel
from .forms import RegisterForm, LoginForm, OTPForm
from django.contrib.auth.hashers import make_password
from utils.user_ip import get_client_ip
from django.utils import timezone
from django.core.cache import cache
from django.utils.crypto import get_random_string
from django.contrib.auth import login, logout, authenticate
from django.http import HttpResponse
from services.email.send_otp import send_email

class RegisterView(View):
    def get(self, request):
        form = RegisterForm()
        return render(request, 'register.html', {'form': form})

    def post(self, request):
        form = RegisterForm(request.POST)
        if form.is_valid():
            ip = get_client_ip(request)
            otp = get_random_string(length=6, allowed_chars='0123456789')
            cache_key = f'otp_{ip.replace(".", "_")}'
            cache_data = {
                'full_name': form.cleaned_data.get('full_name'),
                'email': form.cleaned_data.get('email'),
                'username': form.cleaned_data.get('username'),
                'skill_level': form.cleaned_data.get('skill_level'),
                'gender': form.cleaned_data.get('gender'),
                'phone': form.cleaned_data.get('phone'),
                'password': make_password(form.cleaned_data.get('password')),
                'otp': otp,
                'ip': ip,
                'timestamp': timezone.now().timestamp()
            }
            cache.set(cache_key, cache_data, timeout=120)
            send_email(
                subject="فعالسازی حساب کاربری",
                to=form.cleaned_data.get('email'),
                context={
                    "otp_code": otp,
                    "user_name": form.cleaned_data.get('full_name')  # اضافه کردن نام کاربر
                },
                template_name="email_templates/otp_email.html"
            )
            return redirect('otp_page')
        return render(request, 'register.html', {'form': form})


class OTPView(View):
    def get_otp_data(self, request):
        ip = get_client_ip(request)
        cache_key = f'otp_{ip.replace(".", "_")}'
        cache_data = cache.get(cache_key)
        if cache_data is None:
            return None
        return cache_data, cache_key

    def get(self, request):
        otp_data = self.get_otp_data(request)
        if otp_data is None:
            return redirect('register')
        form = OTPForm()
        return render(request, 'otp.html', {'form': form})

    def post(self, request):
        otp_data = self.get_otp_data(request)
        if otp_data is None:
            return redirect('register')
        form = OTPForm(request.POST)
        data = otp_data[0]
        cache_key = otp_data[1]
        if not form.is_valid():
            return render(request, 'otp.html', {'form': form})
        user_code = form.cleaned_data['code']
        save_otp = data['otp']
        if user_code != save_otp:
            form.add_error(None, 'کد وارد شده اشتباه است.به دلایل امنیتی حذف شده دوباره ثبت نام کنید')
            cache.delete(cache_key)
            return render(request, 'otp.html', {'form': form, 'otp_delete': True})
        user_data = RegisterModel(
            full_name=data['full_name'],
            email=data['email'],
            username=data['username'],
            password=data['password'],
            phone=data['phone'],
            gender=data['gender'],
            skill_level=data['skill_level'],
        )
        user_data.save()
        cache.delete(cache_key)
        return redirect('login')


class LoginView(View):
    def get(self, request):
        form = LoginForm()
        return render(request, 'login.html', {'form': form})

    def post(self, request):
        form = LoginForm(request.POST)
        if not form.is_valid():
            return render(request, 'login.html', {'form': form})
        user = form.cleaned_data.get('user')
        if not user.is_active:
            form.add_error(None, 'حساب کاربری شما غیرفعال است. ')
            return render(request, 'login.html', {'form': form})
        login(request, user)
        return redirect('index')


class LogoutView(View):
    def get(self, request):
        logout(request)
        return redirect('index')


def index(request):
    return HttpResponse("<h1>موفق</h1>")
    
