import { useId, useRef, useState, type FormEvent } from 'react';
import { useContent } from '../i18n';

const endpoint = 'https://api.web3forms.com/submit';
// La clave de acceso de Web3Forms se configura en el entorno; el correo de destino vive en su panel.
const accessKey = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

type Status = 'idle' | 'sending' | 'success' | 'error';
type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

export function ContactForm() {
  const { contact } = useContent();
  const { form } = contact;
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});

  if (!accessKey) return <p className="note">{form.notConfigured}</p>;

  const validate = (data: FormData): Errors => {
    const found: Errors = {};
    if (String(data.get('name') ?? '').trim().length < 2) found.name = form.errors.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(data.get('email') ?? '').trim())) found.email = form.errors.email;
    if (String(data.get('message') ?? '').trim().length < 10) found.message = form.errors.message;
    return found;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    const data = new FormData(event.currentTarget);
    const found = validate(data);
    setErrors(found);
    const firstInvalid = (['name', 'email', 'message'] as const).find((field) => found[field]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    // Campo trampa: las personas no lo ven ni lo rellenan; los bots sí.
    if (data.get('botcheck')) {
      setStatus('success');
      return;
    }
    setStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: 'Mensaje desde el portfolio',
          from_name: 'Portfolio',
          name: String(data.get('name')).trim(),
          email: String(data.get('email')).trim(),
          message: String(data.get('message')).trim(),
          botcheck: '',
        }),
      });
      const result = (await response.json()) as { success?: boolean };
      if (response.ok && result.success) {
        setStatus('success');
        formRef.current?.reset();
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  const field = (name: 'name' | 'email' | 'message', label: string, control: 'input' | 'textarea') => {
    const error = errors[name];
    const common = {
      id: `${id}-${name}`,
      name,
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? `${id}-${name}-error` : undefined,
      required: true,
    } as const;
    return (
      <div className="field">
        <label htmlFor={common.id}>{label}</label>
        {control === 'textarea' ? (
          <textarea {...common} rows={5} maxLength={2000} />
        ) : (
          <input {...common} type={name === 'email' ? 'email' : 'text'} autoComplete={name === 'email' ? 'email' : 'name'} maxLength={120} />
        )}
        {error && (
          <p className="field-error" id={`${id}-${name}-error`}>
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <form ref={formRef} className="contact-form" onSubmit={onSubmit} noValidate>
      {field('name', form.name, 'input')}
      {field('email', form.email, 'input')}
      {field('message', form.message, 'textarea')}
      <div className="trap" aria-hidden="true">
        <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="actions">
        <button type="submit" className="button primary" disabled={status === 'sending'}>
          {status === 'sending' ? form.sending : form.send}
        </button>
      </p>
      <div className="form-status" role="status" aria-live="polite">
        {status === 'success' && <p className="success">{form.success}</p>}
      </div>
      <div role="alert">{status === 'error' && <p className="field-error">{form.error}</p>}</div>
    </form>
  );
}
