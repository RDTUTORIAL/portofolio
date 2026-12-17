import { useLayoutEffect, useRef, useState } from 'react';
import { sendMessage, validateMessage } from './submit';

export function useMessage(onSend) {
    const pending = useRef(null);
    const [status, setStatus] = useState('');
    const [errors, setErrors] = useState({});
    const sending = status === 'sending';

    useLayoutEffect(() => () => {
        pending.current?.abort();
        pending.current = null;
    }, []);

    async function submit(event) {
        event.preventDefault();
        if (pending.current) return;
        const form = event.currentTarget;
        const fields = Object.fromEntries(new FormData(form));
        const invalid = validateMessage(fields);
        setErrors(invalid);
        const first = Object.keys(invalid)[0];
        if (first) {
            setStatus('');
            form.elements.namedItem(first).focus({ preventScroll: true });
            return;
        }

        const request = new AbortController();
        pending.current = request;
        setStatus('sending');
        const timer = setTimeout(() => request.abort(), 20000);
        const stopTimer = () => clearTimeout(timer);
        request.signal.addEventListener('abort', stopTimer, { once: true });
        try {
            await sendMessage(fields, request.signal);
            request.signal.throwIfAborted();
        } catch {
            if (pending.current === request) setStatus('error');
            return;
        } finally {
            stopTimer();
            if (pending.current === request) pending.current = null;
        }

        form.reset();
        setStatus('success');
        onSend?.();
    }

    function edit() {
        if (Object.keys(errors).length) setErrors({});
        if (status) setStatus('');
    }

    return { status, errors, sending, submit, edit };
}
