import {useState, useEffect} from "react"
import {useNavigate} from "react-router-dom";
import axios from "axios";
import ThemeInput from "./ThemeInput";
import LoadingStatus from "./LoadingStatus";
import {API_BASE_URL} from "../util";


function StoryGenerator() {
    const navigate = useNavigate()
    const [theme, setTheme] = useState("")
    const [jobId, setJobId] = useState(null)

    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!jobId) return

        const controller = new AbortController()
        const {signal} = controller
        let timer

        async function pollJobStatus() {
            try {
                const {data} = await axios.get(`${API_BASE_URL}/jobs/${jobId}`, {signal})
                if (signal.aborted) return

                const {status, story_id, error} = data
                if (status === "failed" || error) {
                    setError(error || "Failed to generate story")
                } else if (status === "completed" && story_id) {
                    navigate(`/story/${story_id}`)
                    return
                } else if (status === "pending" || status === "processing") {
                    timer = setTimeout(pollJobStatus, 5000)
                    return
                } else {
                    setError("The server returned an invalid story status")
                }
            } catch (e) {
                if (signal.aborted) return
                setError(e.response?.status === 404
                    ? "Story generation job was not found"
                    : `Failed to check story status: ${e.message}`)
            }
            setLoading(false)
        }

        pollJobStatus()
        return () => {
            clearTimeout(timer)
            controller.abort()
        }
    }, [jobId, navigate])

    const generateStory = async (theme) => {
        setLoading(true)
        setError(null)
        setTheme(theme)

        try {
            const {data} = await axios.post(`${API_BASE_URL}/stories/create`, {theme})
            if (!data?.job_id) throw new Error("Missing job ID")
            setJobId(data.job_id)
        } catch (e) {
            setLoading(false)
            setError(`Failed to generate story: ${e.message}`)
        }
    }

    const reset = () => {
        setJobId(null)
        setError(null)
        setTheme("")
        setLoading(false)
    }

    return <div className="story-generator">
        {error && <div className="error-message">
            <p>{error}</p>
            <button onClick={reset}>Try Again</button>
        </div>}

        {!jobId && !error && !loading && <ThemeInput onSubmit={generateStory}/>}

        {loading && <LoadingStatus theme={theme} />}
    </div>
}

export default StoryGenerator
