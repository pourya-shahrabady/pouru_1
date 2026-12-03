from django import forms
from django.forms import ModelForm
from .models import RegisterModel
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
import re
from django.db.models import Q


class RegisterForm(forms.ModelForm):
    confirm_password = forms.CharField(
        required=True,
        label='تکرار رمز عبور',

        widget=forms.PasswordInput(attrs={"class": "input",
                                          "id": "confirm",
                                          "type": "password",
                                          "dir": "ltr",
                                          "placeholder": "••••••••",
                                          "autocomplete": "new-password"}),
        error_messages={'required': 'تکرار رمز عبور الزامی است.'})

    class Meta:
        model = RegisterModel
        fields = ['full_name', 'email', 'password', 'username', 'gender', 'skill_level', 'phone']
        widgets = {
            'full_name': forms.TextInput(attrs={"class": "input",
                                                "id": "full_name",
                                                "type": "text",
                                                "placeholder": "مثلاً علی محمدی",
                                                "autocomplete": "name"}),
            'email': forms.EmailInput(attrs={"class": "input",
                                             "id": "email",
                                             "type": "email",
                                             "dir": "ltr",
                                             "placeholder": "name@example.com",
                                             "autocomplete": "email"}),
            'password': forms.PasswordInput(attrs={"class": "input",
                                                   "id": "password",
                                                   "type": "password",
                                                   "dir": "ltr",
                                                   "placeholder": "••••••••",
                                                   "autocomplete": "new-password"}),
            'username': forms.TextInput(attrs={"class": "input",
                                               "id": "username",
                                               "type": "text",
                                               "dir": "ltr",
                                               "placeholder": "ali_dev",
                                               "autocomplete": "username"}),
            'phone': forms.TelInput(attrs={"class": "input",
                                           "id": "mobile",
                                           "type": "tel",
                                           "dir": "ltr",
                                           "placeholder": "09xxxxxxxxx",
                                           "inputmode": "numeric",
                                           "maxlength": "11"}),
            'skill_level': forms.Select(attrs={"class": "select",
                                               "id": "level"},choices=RegisterModel.SKILL_LEVEL),
        }
        error_messages = {
            'full_name': {'required': 'نام و نام خانوادگی خود را وارد کنید.',
                          'max_length': 'نام و نام خانوادگی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد.'},
            'email': {'required': 'ایمیل خود را وارد کنید.',
                      'invalid': 'فرمت ایمیل وارد شده صحیح نیست.',
                      'unique': 'این ایمیل قبلاً در سیستم ثبت شده است.'},
            'password': {'required': 'رمز عبور خود را وارد کنید.'},
            'username': {'required': 'نام کاربری خود را وارد کنید.',
                         'unique': 'این نام کاربری قبلاً انتخاب شده است.'},
            'phone': {'required': 'شماره موبایل خود را وارد کنید.',
                      'unique': 'این شماره موبایل قبلاً ثبت شده است.'},
            'skill_level': {'required': ""}
        }

    def clean(self):
        cleaned_data = super().clean()
        confirm_password = cleaned_data.get('confirm_password')
        password = cleaned_data.get('password')
        if not confirm_password:
            self.add_error('confirm_password', 'تکرار رمز عبور را وارد کنید.')
        elif confirm_password != password:
            self.add_error('confirm_password', 'رمز عبور و تکرار آن با یکدیگر مطابقت ندارند.')
        return cleaned_data


class LoginForm(forms.Form):
    email_or_phone = forms.CharField(
        required=True,
        label='ایمیل/شماره',
        widget=forms.TextInput(attrs={"class": "input",
                                      "id": "email",
                                      "type": "text",
                                      "dir": "ltr",
                                      "placeholder": "name@example.com/09xxxxxxxxx"}),
        error_messages={'required': 'شماره موبایل یا ایمیل خود را وارد کنید.'}
    )
    password = forms.CharField(
        required=True,
        label='رمز عبور',
        widget=forms.PasswordInput(attrs={"class": "input",
                                          "id": "password",
                                          "type": "password",
                                          "dir": "ltr",
                                          "placeholder": "••••••••"}),
        error_messages={'required': 'رمز عبور خود را وارد کنید.'}
    )

    def clean(self):
        cleaned_data = super().clean()
        email_or_phone = cleaned_data.get('email_or_phone')
        password = cleaned_data.get('password')
        if email_or_phone and password:
            user = RegisterModel.objects.filter(Q(email=email_or_phone) | Q(phone=email_or_phone)).first()
            if user is None or not user.check_password(password):
                raise forms.ValidationError('شماره موبایل/ایمیل یا رمز عبور اشتباه است.')
            cleaned_data['user'] = user
        return cleaned_data


class OTPForm(forms.Form):
    digit_1 = forms.CharField(required=True, max_length=1, widget=forms.TextInput(
        attrs={"class": "otp__box", "type": "text", "inputmode": "numeric"}))
    digit_2 = forms.CharField(required=True, max_length=1, widget=forms.TextInput(
        attrs={"class": "otp__box", "type": "text", "inputmode": "numeric"}))
    digit_3 = forms.CharField(required=True, max_length=1, widget=forms.TextInput(
        attrs={"class": "otp__box", "type": "text", "inputmode": "numeric"}))
    digit_4 = forms.CharField(required=True, max_length=1, widget=forms.TextInput(
        attrs={"class": "otp__box", "type": "text", "inputmode": "numeric"}))
    digit_5 = forms.CharField(required=True, max_length=1, widget=forms.TextInput(
        attrs={"class": "otp__box", "type": "text", "inputmode": "numeric"}))
    digit_6 = forms.CharField(required=True, max_length=1, widget=forms.TextInput(
        attrs={"class": "otp__box", "type": "text", "inputmode": "numeric"}))

    def clean(self):
        cleaned_data = super().clean()
        digits = [cleaned_data.get('digit_1'), cleaned_data.get('digit_2'), cleaned_data.get('digit_3'),
                  cleaned_data.get('digit_4'), cleaned_data.get('digit_5'), cleaned_data.get('digit_6')]
        if not all(digits):
            raise forms.ValidationError('لطفاً تمام ۶ رقم کد تأیید را وارد کنید.')
        for d in digits:
            if not d.isdigit():
                raise forms.ValidationError("فقط وارد کردن عدد مجاز است")
        cleaned_data['code'] = "".join(digits)
        return cleaned_data
