const messages = {
    submitting: "Sending your story idea…",
    pending: "Your story is in the queue…",
    processing: "Writing the scenes and choices…",
    reading: "Opening your story…"
}

export default function LoadingStatus({theme, stage = "reading"}) {
    return <section role="status" aria-live="polite">
        <div className="eyebrow">{theme ? "Creating your story" : "Story reader"}</div>
        <h2>{theme || "Turning the page…"}</h2>
        <div className="progress" />
        <p>{messages[stage]}</p>
    </section>
}
