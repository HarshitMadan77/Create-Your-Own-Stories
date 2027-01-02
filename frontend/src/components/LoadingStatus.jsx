export default function LoadingStatus({theme}) {
    return <section role="status">
        <div className="eyebrow">{theme ? "Creating your story" : "Opening your story"}</div>
        <h2>{theme || "Turning the page…"}</h2>
        <div className="progress" />
        {theme && <p>Writing the paths your adventure could take…</p>}
    </section>
}
