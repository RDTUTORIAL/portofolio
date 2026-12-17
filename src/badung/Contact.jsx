import { createElement } from 'react'
import {
  ArrowUpRight,
  GithubLogo,
  InstagramLogo,
  PaperPlaneTilt,
  TelegramLogo,
  WhatsappLogo,
} from '@phosphor-icons/react'
import { useMessage } from '../components/canvas/rooms/Contact/useMessage'
import { profiles } from '../data/profile'

const channels = [
  ['WhatsApp', WhatsappLogo, profiles.whatsapp],
  ['Telegram', TelegramLogo, profiles.telegram],
  ['GitHub', GithubLogo, profiles.github],
  ['Instagram', InstagramLogo, profiles.instagram],
]

export default function Contact() {
  const { status, errors, sending, submit, edit } = useMessage()

  return (
    <>
      <p>Punya proyek untuk dibahas? Ceritakan siapa penggunanya dan apa yang perlu mereka lakukan.</p>
      <div className="bd-channels">
        {channels.map(([name, icon, url]) => (
          <a key={name} href={url} target="_blank" rel="noreferrer">
            {createElement(icon, { size: 21 })}
            {name}
            <ArrowUpRight size={15} />
          </a>
        ))}
      </div>
      <form
        className="bd-message ph-no-capture"
        aria-label="Kirim pesan ke Danis"
        method="post"
        onSubmit={submit}
        onInput={edit}
        onFocus={(event) => event.target.closest('label')?.scrollIntoView({ block: 'nearest' })}
        noValidate
      >
        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            readOnly={sending}
            maxLength={50}
            required
            aria-invalid={!!errors.email}
          />
        </label>
        <label>
          Subjek
          <input name="subject" readOnly={sending} maxLength={50} required aria-invalid={!!errors.subject} />
        </label>
        <label>
          Pesan
          <textarea
            name="message"
            rows={4}
            readOnly={sending}
            maxLength={300}
            required
            aria-invalid={!!errors.message}
          />
        </label>
        <div role="status">
          {errors.email
            ? 'Periksa kembali alamat email.'
            : errors.subject
              ? 'Isi subjek pesan.'
              : errors.message && 'Tulis pesanmu dulu.'}
          {status === 'error' && 'Pengiriman belum terkonfirmasi. Coba lagi atau gunakan kontak di atas.'}
          {status === 'success' && 'Pesan terkirim. Terima kasih!'}
        </div>
        <button type="submit" className="bd-primary" disabled={sending}>
          <PaperPlaneTilt size={18} />
          {sending ? 'Mengirim…' : 'Kirim pesan'}
        </button>
        <a href="/card" target="_blank" rel="noreferrer">
          Kartu kontak <ArrowUpRight />
        </a>
      </form>
    </>
  )
}
