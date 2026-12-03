from django.core.mail import EmailMultiAlternatives  # فقط این خط تغییر کرده است
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django.conf import settings


def send_email(subject, to, context, template_name):
    try:
        html_content = render_to_string(template_name, context)
        text_content = strip_tags(html_content)
        from_email = settings.EMAIL_HOST_USER

        # ساخت و ارسال ایمیل با روش استاندارد (جلوگیری از اسپم)
        msg = EmailMultiAlternatives(subject, text_content, from_email, [to])
        msg.attach_alternative(html_content, "text/html")
        msg.send()

        return True
    except Exception as err:
        print(err)
        return False