import { useState } from "react"

const ideas = {
    Fantasy: "M3 21 16 8l-3-3L0 18zM10 8l3 3M19 1v6m-3-3h6M5 1v5M2.5 3.5h5M19 13v6m-3-3h6",
    Mystery: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 7 7",
    "Sci-fi": "M14 7a7 7 0 1 1-4-2M4 11C-6 20 8 18 17 12S22 3 15 6",
    Pirates: "M2 15h20l-4 5H6zM11 15V2l8 10h-8M8 6l-5 6h5z"
}

export default function ThemeInput({onSubmit}) {
    const [theme, setTheme] = useState("")
    const [error, setError] = useState(false)

    function update(value) {
        setTheme(value)
        setError(false)
    }

    function submit(event) {
        event.preventDefault()
        if (!theme.trim()) return setError(true)
        const settings = Object.fromEntries(new FormData(event.currentTarget))
        onSubmit({...settings, theme: theme.trim()})
    }

    return <>
        <div className="eyebrow">Interactive story generator</div>
        <h1>Every choice<br/><em>writes a story.</em></h1>
        <p className="intro">Start with a theme. Step into a world where your decisions shape the ending.</p>
        <form onSubmit={submit}>
            <div className="composer">
                <input aria-label="Story theme" aria-invalid={error} maxLength={500}
                    placeholder="Enter a theme or story idea..."
                    value={theme} onChange={e => update(e.target.value)} />
                <button className="primary">Create story <span aria-hidden="true">→</span></button>
            </div>
            {error && <p role="alert">Enter a theme to start your story.</p>}
        <div className="ideas">
            <span>Try</span>
            {Object.entries(ideas).map(([name, path]) =>
                <button type="button" key={name} aria-pressed={theme === name} onClick={() => update(name)}>
                    <svg width="17" height="17" viewBox="-1 0 26 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
                    {name}
                </button>
            )}
        </div>
        <details>
            <summary>Customize your story</summary>
            <div className="settings">
                <label>Main character
                    <input name="protagonist" maxLength={80} placeholder="Let the story decide"/>
                </label>
                <label>Tone
                    <select name="tone">
                        <option>Surprise me</option><option>Playful</option><option>Suspenseful</option>
                        <option>Cozy</option><option>Epic</option>
                    </select>
                </label>
                <label>Scene length
                    <select name="length" defaultValue="Standard">
                        <option>Short</option><option>Standard</option><option>Detailed</option>
                    </select>
                </label>
                <label>Difficulty
                    <select name="difficulty" defaultValue="Balanced">
                        <option>Easy</option><option>Balanced</option><option>Challenging</option>
                    </select>
                </label>
            </div>
        </details>
        </form>
    </>
}
