import { useRef } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import StoryLoader from './components/StoryLoader'
import StoryGenerator from './components/StoryGenerator'
import Landscape from './components/Landscape'
import './App.css'

export default function App() {
  const guide = useRef(null)
  return <BrowserRouter>
    <Landscape />
    <div className="shell">
      <header className="masthead">
        <Link to="/" className="brand"><img src="/favicon.svg" alt="" width="38"/>Fablewood</Link>
        <button className="help" onClick={() => guide.current.showModal()}>
          <span aria-hidden="true">?</span> How it works
        </button>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<StoryGenerator />} />
          <Route path="/story/:id" element={<StoryLoader />} />
        </Routes>
      </main>
    </div>
    <dialog ref={guide} aria-labelledby="guide-title">
      <h2 id="guide-title">How it works</h2>
      <ol>
        <li>Enter a theme or pick a suggestion.</li>
        <li>Select Create story and keep this tab open while AI writes your adventure.</li>
        <li>Choose what happens next. Restart to explore a different ending.</li>
      </ol>
      <button className="primary" onClick={() => guide.current.close()}>Got it</button>
    </dialog>
  </BrowserRouter>
}
