import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, ArrowUpRight, Check, Cube, Sparkle, X } from '@phosphor-icons/react'
import { services } from '../../build/content'
import { useSecrets } from '../context/SecretsContext'
import { fullName, journeyId } from '../data/profile'
import { draftCards } from '../data/drafts'
import { SECRET_CONTENT, SECRET_UNLOCK_TARGET } from '../data/secretContent'
import { catalog, featured } from './projects'
import Contact from './Contact'

function TextLink({ id }) {
  return (
    <a href={'/?view=text#' + id} target="_blank" rel="noreferrer">
      Profil teks <ArrowUpRight />
    </a>
  )
}

function Project({ project, select }) {
  return (
    <>
      <p lang="en">{project.description}</p>
      <div className="bd-links">
        {select && featured.includes(project) && (
          <button onClick={() => select(project.id)}>
            <Cube />
            Buka maket
          </button>
        )}
        <TextLink id={project.id} />
        {project.url.startsWith('https://') ? (
          <a href={project.url} target="_blank" rel="noreferrer">
            Lihat proyek <ArrowUpRight />
          </a>
        ) : (
          <span>Akses terbatas</span>
        )}
      </div>
    </>
  )
}

function Directory({ select, works }) {
  return (
    <div className="bd-list">
      {(works ? catalog : services).map((entry) => (
        <details key={entry.id} name="directory">
          <summary>
            {entry.title || entry.name}
            {works && featured.includes(entry) && <Cube aria-label="Tersedia dalam 3D" />}
          </summary>
          {works ? (
            <Project project={entry} select={select} />
          ) : (
            <>
              <p lang="en">{entry.description}</p>
              <div className="bd-links">
                {entry.example && (
                  <button onClick={() => select(entry.example)}>
                    {featured.find((item) => item.id === entry.example).title}
                    <ArrowRight />
                  </button>
                )}
                <TextLink id={entry.id} />
              </div>
            </>
          )}
        </details>
      ))}
    </div>
  )
}

function Discoveries({ searching, toggleSearch, setPanel }) {
  const {
    isBlueprintUnlocked,
    isBlueprintActive,
    toggleBlueprintMode,
    discoveredSecrets,
    secretCount,
    secretTotal,
    openDraftRoom,
  } = useSecrets()
  return (
    <>
      <p>
        Ada {secretTotal} benda tersembunyi di ketiga maket. Temukan {SECRET_UNLOCK_TARGET} untuk membuka
        Blueprint dan Draft Room.
      </p>
      <div className="bd-links">
        <button className="bd-primary" onClick={toggleSearch}>
          <Sparkle />
          {searching ? 'Akhiri pencarian' : 'Cari objek'}
        </button>
        {isBlueprintUnlocked && (
          <>
            <button aria-pressed={isBlueprintActive} onClick={toggleBlueprintMode}>
              {isBlueprintActive ? 'Matikan Blueprint' : 'Aktifkan Blueprint'}
            </button>
            <button
              onClick={() => {
                openDraftRoom()
                setPanel('drafts')
              }}
            >
              Draft Room
              <ArrowRight />
            </button>
          </>
        )}
      </div>
      <h3>
        {secretCount} dari {secretTotal} ditemukan
      </h3>
      {discoveredSecrets.map((id) => (
        <div className="bd-note" key={id} lang="en">
          <strong>
            <Check /> {SECRET_CONTENT[id].title}
          </strong>
          <p>{SECRET_CONTENT[id].line}</p>
        </div>
      ))}
    </>
  )
}

export default function Panels({ panel, setPanel, project, select, searching, toggleSearch, close }) {
  const dialog = useRef(null)
  const title = useRef(null)
  const { activeSecret } = useSecrets()
  const names = {
    works: 'Semua karya',
    services: 'Layanan',
    about: 'Tentang Danis',
    contact: 'Hubungi Danis',
    detail: project.title,
    secrets: 'Penemuan',
    drafts: 'Draft Room',
    clue: activeSecret?.title,
  }

  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  useLayoutEffect(() => {
    title.current.focus({ preventScroll: true })
    dialog.current.scrollTop = 0
  }, [panel])

  return (
    <dialog
      ref={dialog}
      className="bd-panel"
      aria-labelledby="bd-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) close()
      }}
    >
      <div className="bd-sheet">
        <div className="bd-panel-head">
          <h2 id="bd-title" ref={title} tabIndex={-1}>
            {names[panel]}
          </h2>
          <button aria-label="Tutup" onClick={close}>
            <X size={22} />
          </button>
        </div>
        {panel === 'detail' && (
          <>
            <Project project={project} />
            <div className="bd-links">
              <button onClick={() => setPanel('services')}>
                Layanan <ArrowRight />
              </button>
              <button onClick={() => setPanel('contact')}>
                Hubungi Danis <ArrowRight />
              </button>
            </div>
          </>
        )}
        {(panel === 'works' || panel === 'services') && (
          <Directory select={select} works={panel === 'works'} />
        )}
        {panel === 'contact' && <Contact />}
        {panel === 'about' && (
          <>
            <p>Namaku {fullName}, biasa dipanggil Danis. Aku software developer dari Badung, Bali.</p>
            <p>{journeyId}</p>
            <p>
              Hari ini aku membangun aplikasi web dan mengintegrasikan AI serta perangkat IoT ke dalam
              software.
            </p>
            <div className="bd-links">
              <button onClick={() => setPanel('works')}>
                Lihat karya <ArrowRight />
              </button>
              <button onClick={() => setPanel('contact')}>
                Kontak <ArrowRight />
              </button>
              <TextLink id="journey" />
            </div>
          </>
        )}
        {panel === 'secrets' && <Discoveries {...{ searching, toggleSearch, setPanel }} />}
        {panel === 'clue' && (
          <>
            <p lang="en">{activeSecret?.line}</p>
            <div className="bd-links">
              <button className="bd-primary" onClick={close}>
                Lanjut mencari
              </button>
              <button onClick={() => setPanel('secrets')}>
                Lihat penemuan <ArrowRight />
              </button>
            </div>
          </>
        )}
        {panel === 'drafts' &&
          draftCards.map((draft) => (
            <div key={draft.tag} className="bd-note" lang="en">
              <strong>{draft.title}</strong>
              <p>{draft.body}</p>
            </div>
          ))}
      </div>
    </dialog>
  )
}
