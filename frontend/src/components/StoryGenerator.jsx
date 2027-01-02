import {useState, useEffect} from "react"
import {useNavigate} from "react-router-dom"
import axios from "axios"
import ThemeInput from "./ThemeInput"
import LoadingStatus from "./LoadingStatus"
import {API_BASE_URL} from "../util"

export default function StoryGenerator() {
    const navigate = useNavigate()
    const [theme, setTheme] = useState("")
    const [jobId, setJobId] = useState(null)
    const [error, setError] = useState("")
    const [stage, setStage] = useState("")

    useEffect(() => {
        if (!jobId || error) return
        const controller = new AbortController()
        const {signal} = controller
        const deadline = Date.now() + 180000
        let timer

        async function poll() {
            try {
                const {data} = await axios.get(`${API_BASE_URL}/jobs/${jobId}`, {signal, timeout: 15000})
                if (signal.aborted) return
                const {status, story_id} = data
                if (status === "completed" && story_id && !data.error) {
                    navigate(`/story/${story_id}`)
                    return
                }
                if (data.error || !["pending", "processing"].includes(status)) {
                    setJobId(null)
                    setError("We couldn't finish this story. Your settings are saved here. Try creating it again.")
                } else if (Date.now() >= deadline) {
                    setError("Your story is taking longer than usual. Check again to see if it’s ready.")
                } else {
                    setStage(status)
                    timer = setTimeout(poll, 4000)
                }
            } catch (e) {
                if (signal.aborted) return
                if (e.response?.status === 404) {
                    setJobId(null)
                    setError("This request has expired. Create your story again.")
                } else {
                    setError("We lost the connection. Check again to resume this request.")
                }
            }
        }

        poll()
        return () => {
            clearTimeout(timer)
            controller.abort()
        }
    }, [jobId, error, navigate])

    async function generateStory(settings) {
        setStage("submitting")
        setError("")
        setTheme(settings.theme)
        try {
            const {data} = await axios.post(`${API_BASE_URL}/stories/create`, settings, {timeout: 15000})
            if (!data?.job_id) throw new Error("Missing job ID")
            setJobId(data.job_id)
            setStage("pending")
        } catch (e) {
            setError(e.response?.status === 422
                ? "Check your theme and story settings, then try again."
                : "We couldn't confirm your request. Check your connection and try again.")
        }
    }

    function edit() {
        setJobId(null)
        setStage("")
        setError("")
    }

    return <div className="story-generator">
        <div hidden={!!stage}><ThemeInput onSubmit={generateStory}/></div>
        {error ? <div className="error-message" role="alert">
            <p>{error}</p>
            {jobId && <button onClick={() => setError("")}>Check again</button>}
            <button onClick={edit}>Back to settings</button>
        </div> : stage && <LoadingStatus theme={theme} stage={stage}/>}
    </div>
}
