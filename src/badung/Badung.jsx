import { lazy, Suspense, useReducer, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  MapPin,
  Coffee,
  ArrowsClockwise,
  Compass,
  Package,
  Scan,
  TextAlignLeft,
  Sparkle,
} from '@phosphor-icons/react'
import { PerformanceProvider } from '../context/PerformanceProvider'
import { AchievementsProvider } from '../context/AchievementsProvider'
import { SecretsProvider } from '../context/SecretsProvider'
import { useSecrets } from '../context/SecretsContext'
import { demoReducer, featured, initialDemo } from './projects'
import Panels from './Panels'
import './world.css'

const World = lazy(() => import('./World'))
const examples = [
  {
    Icon: Coffee,
    title: ['Satu stempel,', 'dua layar.'],
    intro: 'Di Iraga Coffee, aku membuat pemindai stempel untuk staf dan halaman untuk member.',
    action: 'Coba satu stempel',
    result: ['Stempel', 'masuk.'],
    change: 'Staf memindai di kasir. Jumlah stempel di akun contoh naik dari dua menjadi tiga.',
    explanation: 'Pemindai mencatat stempel. Pelanggan melihat hasil dan mengecek hadiah lewat akun mereka.',
    stack: 'Laravel · React · Tailwind CSS',
    diagram: ['Pemindai staf', '+1 stempel', 'Akun member'],
  },
  {
    Icon: Compass,
    title: ['Dari peta', 'ke perjalanan.'],
    intro:
      'Untuk Eastland Bali Tour, aku menyatukan panduan destinasi, pilihan paket wisata, dan cara memesan.',
    action: 'Pilih rute pantai',
    result: ['Rute pantai', 'dipilih.'],
    change: 'Pengunjung bisa beralih dari panduan pantai ke paket yang sesuai. Ini simulasi tanpa pemesanan.',
    explanation:
      'Panduan menjawab pertanyaan soal destinasi. Halaman paket memberi pilihan perjalanan dan cara memesan.',
    stack: 'WordPress · Elementor',
    diagram: ['Destinasi', 'Paket wisata', 'Cara pesan'],
  },
  {
    Icon: Package,
    title: ['Satu paket,', 'stok tercatat.'],
    intro:
      'Aku membangun dashboard internal Mahaputra Sejahtera untuk mengelola pembelian, stok, dan operasional tim.',
    action: 'Terima satu paket',
    result: ['Paket tiba', 'di gudang.'],
    change:
      'Dalam simulasi ini stok bertambah dari 12 menjadi 13 paket. Angka dan ilustrasi sepenuhnya fiktif.',
    explanation:
      'Tim dapat mencatat pembelian dan mengelola persediaan di satu dashboard. Sistem internal juga mencakup karyawan dan penggajian.',
    stack: 'Laravel · React',
    diagram: ['Pembelian', 'Penerimaan', 'Persediaan'],
  },
]

function Walkthrough({ demo, dispatch, details }) {
  const { index, step } = demo
  const data = examples[index]
  const ActionIcon = index === 0 ? Scan : data.Icon
  const title = [data.title, data.result, ['Di balik', 'layar.']][step]
  return (
    <section className="bd-story" data-step={step}>
      <div className="bd-copy" aria-live="polite" aria-atomic="true">
        <h1>
          {title[0]} <br />
          <em>{title[1]}</em>
        </h1>
        <p>{[data.intro, data.change, data.explanation][step]}</p>
        {step === 1 && (
          <div className="bd-proof">
            {index === 0 ? (
              <>
                {[1, 2, 3].map((n) => (
                  <span key={n}>
                    <Coffee weight="fill" size={19} />
                  </span>
                ))}
                <strong>3 stempel</strong>
              </>
            ) : (
              <>
                <data.Icon size={24} />
                <strong>{index === 1 ? 'Paket pantai' : '12 + 1 = 13 paket'}</strong>
              </>
            )}
            <small>Simulasi</small>
          </div>
        )}
        {step === 2 && (
          <>
            <ol>
              {data.diagram.map((item, i) => (
                <li key={item}>
                  {i > 0 && <ArrowRight />}
                  {item}
                </li>
              ))}
            </ol>
            <strong className="bd-stack">{data.stack}</strong>
          </>
        )}
      </div>
      <div className="bd-actions">
        <button
          className="bd-primary"
          onClick={(event) => {
            // A second click on this same button must not skip the result.
            if (event.detail <= 1) dispatch(['activate', 'explain', 'reset'][step])
          }}
        >
          {step === 0 ? (
            <>
              <ActionIcon size={20} />
              {data.action}
            </>
          ) : step === 1 ? (
            <>
              Lihat cara kerja
              <ArrowRight />
            </>
          ) : (
            <>
              <ArrowsClockwise />
              Ulangi demo
            </>
          )}
        </button>
        <button className="bd-more" onClick={details}>
          Baca ringkasan <ArrowUpRight size={15} />
        </button>
      </div>
    </section>
  )
}

function Portfolio() {
  const [demo, dispatch] = useReducer(demoReducer, initialDemo)
  const { index, step } = demo
  const [panel, setPanel] = useState(null)
  const [searching, setSearching] = useState(false)
  const { secretCount, secretTotal, discoverSecret, dismissActiveSecret, closeDraftRoom } = useSecrets()
  const project = featured[index]
  const { Icon } = examples[index]
  function close() {
    setPanel(null)
    dismissActiveSecret()
    closeDraftRoom()
  }
  function select(id) {
    dispatch(id)
    setSearching(false)
    close()
  }
  function toggleSearch() {
    setSearching((active) => !active)
    close()
  }
  return (
    <main className="bd" lang="id">
      <div
        className="bd-page"
        onKeyDown={(event) => {
          // Holding Enter should perform one action, even when the button label changes.
          if (event.repeat && event.key === 'Enter' && event.target.matches('button')) event.preventDefault()
        }}
      >
        <header className="bd-header">
          <button
            className="bd-brand"
            onClick={() => select(featured[0].id)}
            aria-label="Danis, kembali ke awal"
          >
            <strong>
              Danis<span>.</span>
            </strong>
            <span>
              Creative Software
              <br /> Engineer
            </span>
          </button>
          <nav aria-label="Portofolio">
            <button onClick={() => setPanel('works')}>Karya</button>
            <button onClick={() => setPanel('services')}>Layanan</button>
            <button onClick={() => setPanel('about')}>Tentang</button>
            <button onClick={() => setPanel('contact')}>
              Kontak <ArrowUpRight weight="bold" />
            </button>
          </nav>
        </header>
        <div className="bd-layout">
          <Walkthrough demo={demo} dispatch={dispatch} details={() => setPanel('detail')} />
          <Suspense
            fallback={
              <div className="bd-world">
                <p className="bd-loading">Menyiapkan maket…</p>
              </div>
            }
          >
            <World
              id={project.id}
              step={step}
              dispatch={dispatch}
              searching={searching}
              paused={!!panel}
              onDiscovery={(id) => {
                discoverSecret(id)
                setPanel('clue')
              }}
            />
          </Suspense>
        </div>
        <footer className="bd-footer">
          <div className="bd-place">
            <MapPin size={18} />
            Badung, Bali
          </div>
          <nav aria-label="Pilih maket" className="bd-selector">
            <button aria-label="Proyek sebelumnya" onClick={() => dispatch('previous')}>
              <ArrowLeft />
            </button>
            <button className="bd-current" onClick={() => setPanel('detail')} aria-live="polite">
              <Icon weight="duotone" size={23} />
              {project.title}
              <span>0{index + 1} / 03</span>
            </button>
            <button aria-label="Proyek selanjutnya" onClick={() => dispatch('next')}>
              <ArrowRight />
            </button>
          </nav>
          <div className="bd-tools">
            {searching && <button onClick={toggleSearch}>Selesai</button>}
            <button
              onClick={() => setPanel('secrets')}
              aria-label={'Penemuan ' + secretCount + ' dari ' + secretTotal}
            >
              <Sparkle weight={searching ? 'fill' : 'regular'} size={19} />
              {secretCount}/{secretTotal}
            </button>
            <a href="/?view=text#portfolio" aria-label="Versi teks">
              <TextAlignLeft size={20} />
              <span>Versi teks</span>
            </a>
          </div>
        </footer>
      </div>
      {panel && <Panels {...{ panel, setPanel, project, select, searching, toggleSearch, close }} />}
    </main>
  )
}

export default function Badung() {
  return (
    <PerformanceProvider>
      <AchievementsProvider>
        <SecretsProvider>
          <Portfolio />
        </SecretsProvider>
      </AchievementsProvider>
    </PerformanceProvider>
  )
}
