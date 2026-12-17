const WEB3FORMS_KEY = '2ceaee50-a31e-4936-98fc-ca9648b21cdd';

export function validateMessage({ email, subject, message }) {
    const errors = {};
    if (!email.trim()) errors.email = 'Enter your email';
    else if (email.length > 50 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = 'Check your email address';
    }
    if (!subject.trim() || subject.length > 50) errors.subject = 'Enter a subject (up to 50 characters)';
    if (!message.trim() || message.length > 300) errors.message = 'Enter a message (up to 300 characters)';
    return errors;
}

export async function sendMessage({ email, subject, message }, signal) {
    const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        signal,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            from_name: 'Portfolio Contact',
            email: email.trim(),
            subject,
            message,
        }),
    });
    if (!response.ok || (await response.json())?.success !== true) {
        throw new Error('Delivery was not confirmed');
    }
}
