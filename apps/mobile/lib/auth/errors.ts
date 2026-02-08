const ERROR_MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'E-posta veya şifre hatalı',
  'Email not confirmed': 'E-posta adresiniz henüz doğrulanmadı',
  'User already registered': 'Bu e-posta adresi zaten kayıtlı',
  'Password should be at least 6 characters':
    'Şifre en az 6 karakter olmalıdır',
  'Signup requires a valid password': 'Geçerli bir şifre giriniz',
  'Unable to validate email address: invalid format':
    'Geçersiz e-posta formatı',
  'Email rate limit exceeded':
    'Çok fazla deneme yapıldı. Lütfen biraz bekleyin',
  'For security purposes, you can only request this once every 60 seconds':
    'Güvenlik nedeniyle 60 saniyede bir istek gönderebilirsiniz',
  'Token has expired or is invalid':
    'Doğrulama kodu geçersiz veya süresi dolmuş',
  'Otp has expired':
    'Doğrulama kodunun süresi dolmuş. Yeni kod isteyin.',
  'OTP has expired':
    'Doğrulama kodunun süresi dolmuş. Yeni kod isteyin.',
  'OTP not found':
    'Doğrulama kodu bulunamadı. Yeni kod isteyin.',
  'New password should be different from the old password.':
    'Yeni şifre eski şifreden farklı olmalıdır',
  'Password should be at least 8 characters':
    'Şifre en az 8 karakter olmalıdır',
  'Auth session missing!':
    'Oturum bulunamadı. Lütfen tekrar deneyin.',
};

export function getAuthErrorMessage(error: string): string {
  return ERROR_MESSAGES[error] || 'Bir hata oluştu. Lütfen tekrar deneyin.';
}
