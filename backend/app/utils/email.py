import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587
EMAIL_ADDRESS = "prokade2321@gmail.com@gmail.com"
EMAIL_PASSWORD = "ghfosceatdaaqlhd"  # use App Password, not your regular password

def send_otp_email(to_email: str, otp: str):
    subject = "Your OTP for Movie Ticket Booking"
    body = f"Your OTP is: {otp}"

    msg = MIMEMultipart()
    msg['From'] = EMAIL_ADDRESS
    msg['To'] = to_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
        server.sendmail(EMAIL_ADDRESS, to_email, msg.as_string())
        server.quit()
        print(f"OTP sent to {to_email}")
    except Exception as e:
        print(f"Error sending OTP: {e}")
