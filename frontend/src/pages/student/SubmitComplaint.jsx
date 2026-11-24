
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Send, ClipboardList, MapPin, DoorOpen,
    AlertCircle, CheckCircle2, LoaderCircle
} from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import { getAllHostels } from '../../services/hostelService'
import {
    getMyProfile,
    createMyProfile,
    updateMyProfile
} from '../../services/userService'
import { submitComplaint } from '../../services/complaintService'
import './SubmitComplaint.css'

const categories = [
    { value: 'ELECTRICAL', label: 'Electrical', emoji: '⚡' },
    { value: 'PLUMBING', label: 'Plumbing', emoji: '🚿' },
    { value: 'CLEANING', label: 'Cleaning', emoji: '🧹' },
    { value: 'INTERNET', label: 'Internet', emoji: '📶' },
    { value: 'FURNITURE', label: 'Furniture', emoji: '🪑' },
    { value: 'OTHER', label: 'Other', emoji: '📋' },
]

const priorities = [
    { value: 'LOW', label: 'Low', description: 'Minor issue' },
    { value: 'MEDIUM', label: 'Medium', description: 'Normal issue' },
    { value: 'HIGH', label: 'High', description: 'Needs urgent attention' },
    { value: 'URGENT', label: 'Urgent', description: 'Immediate attention' },
]

export default function SubmitComplaint() {
    const { user } = useAuth()
    const navigate = useNavigate()

    const [hostels, setHostels] = useState([])
    const [profileExists, setProfileExists] = useState(false)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [form, setForm] = useState({
        hostelId: '',
        roomNo: '',
        title: '',
        category: '',
        priority: 'MEDIUM',
        description: '',
    })

    useEffect(() => {
        async function loadFormData() {
            try {
                setLoading(true)
                setError('')

                const hostelResponse = await getAllHostels()
                const activeHostels = (hostelResponse.hostels || [])
                    .filter(hostel => hostel.status === 'ACTIVE')

                setHostels(activeHostels)

                try {
                    const profileResponse = await getMyProfile()
                    const profile = profileResponse.user

                    setProfileExists(true)
                    setForm(previous => ({
                        ...previous,
                        hostelId: profile.hostelId || '',
                        roomNo: profile.roomNo || '',
                    }))
                } catch (profileError) {
                    if (
                        !profileError.message?.toLowerCase().includes('not found')
                    ) {
                        throw profileError
                    }

                    setProfileExists(false)
                }
            } catch (err) {
                setError(err.message || 'Unable to load form details.')
            } finally {
                setLoading(false)
            }
        }

        loadFormData()
    }, [])

    function handleChange(event) {
        const { name, value } = event.target

        setForm(previous => ({
            ...previous,
            [name]: value,
        }))
    }

    async function handleSubmit(event) {
        event.preventDefault()

        setError('')
        setSuccess('')

        if (!form.hostelId || !form.roomNo.trim()) {
            setError('Please select your hostel and enter your room number.')
            return
        }

        if (
            !form.category ||
            !form.title.trim() ||
            !form.description.trim()
        ) {
            setError('Please complete all complaint details.')
            return
        }

        if (!form.priority) {
            setError('Please select complaint priority.')
            return
        }

        if (!user?.name || !user?.email) {
            setError('Your login profile is incomplete. Please log in again.')
            return
        }

        try {
            setSubmitting(true)

            const profileData = {
                name: user.name,
                email: user.email,
                hostelId: form.hostelId,
                roomNo: form.roomNo.trim(),
            }

            if (profileExists) {
                await updateMyProfile(profileData)
            } else {
                await createMyProfile(profileData)
                setProfileExists(true)
            }

            const complaintResponse = await submitComplaint({
                title: form.title.trim(),
                description: form.description.trim(),
                category: form.category,
                priority: form.priority,
                hostelId: form.hostelId,
                roomNo: form.roomNo.trim(),
            })

            console.log(
                'Complaint submitted with priority:',
                complaintResponse.complaint?.priority
            )

            setSuccess('Your complaint has been submitted successfully.')

            setTimeout(() => {
                navigate('/student/complaints')
            }, 900)
        } catch (err) {
            setError(err.message || 'Unable to submit your complaint.')
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="sc-loading">
                <LoaderCircle className="sc-spin" size={30} />
                <p>Preparing your complaint form...</p>
            </div>
        )
    }

    return (
        <div className="sc-page">
            <div className="sc-heading">
                <div>
                    <span className="sc-eyebrow">STUDENT PORTAL / NEW REQUEST</span>
                    <h1>Submit a Complaint</h1>
                    <p>Tell us what's wrong. Our maintenance team is here to help.</p>
                </div>

                <div className="sc-heading-icon">
                    <ClipboardList size={28} />
                </div>
            </div>

            {error && (
                <div className="sc-alert sc-error">
                    <AlertCircle size={19} />
                    {error}
                </div>
            )}

            {success && (
                <div className="sc-alert sc-success">
                    <CheckCircle2 size={19} />
                    {success}
                </div>
            )}

            {hostels.length === 0 && (
                <div className="sc-alert sc-error">
                    <AlertCircle size={19} />
                    No active hostels are available. Please contact your warden.
                </div>
            )}

            <form className="sc-form" onSubmit={handleSubmit}>
                <section className="sc-section">
                    <div className="sc-section-heading">
                        <div className="sc-section-icon">
                            <MapPin size={19} />
                        </div>

                        <div>
                            <h2>Location details</h2>
                            <p>Where should our maintenance team visit?</p>
                        </div>
                    </div>

                    <div className="sc-grid">
                        <div className="sc-field">
                            <label htmlFor="hostelId">Select hostel *</label>

                            <select
                                id="hostelId"
                                name="hostelId"
                                value={form.hostelId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose your hostel</option>

                                {hostels.map(hostel => (
                                    <option
                                        key={hostel.hostelId}
                                        value={hostel.hostelId}
                                    >
                                        {hostel.name} ({hostel.hostelType})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="sc-field">
                            <label htmlFor="roomNo">Room number *</label>

                            <div className="sc-input-icon">
                                <DoorOpen size={18} />

                                <input
                                    id="roomNo"
                                    name="roomNo"
                                    type="text"
                                    placeholder="e.g. B204"
                                    value={form.roomNo}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <p className="sc-helper">
                        Your hostel and room details will be saved to your student profile.
                    </p>
                </section>

                <div className="sc-divider" />

                <section className="sc-section">
                    <div className="sc-section-heading">
                        <div className="sc-section-icon">
                            <ClipboardList size={19} />
                        </div>

                        <div>
                            <h2>Complaint details</h2>
                            <p>Describe the issue you are facing.</p>
                        </div>
                    </div>

                    <div className="sc-field">
                        <label>Complaint category *</label>

                        <div className="sc-category-grid">
                            {categories.map(category => (
                                <button
                                    type="button"
                                    key={category.value}
                                    className={`sc-category-option ${form.category === category.value
                                        ? 'sc-category-selected'
                                        : ''
                                        }`}
                                    onClick={() => setForm(previous => ({
                                        ...previous,
                                        category: category.value,
                                    }))}
                                >
                                    <span className="sc-category-emoji">
                                        {category.emoji}
                                    </span>

                                    <span>{category.label}</span>

                                    {form.category === category.value && (
                                        <CheckCircle2 size={16} />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="sc-field">
                        <label htmlFor="title">Complaint title *</label>

                        <input
                            id="title"
                            name="title"
                            type="text"
                            placeholder="e.g. Ceiling fan is not working"
                            value={form.title}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="sc-field">
                        <label htmlFor="priority">Complaint priority *</label>

                        <select
                            id="priority"
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            required
                        >
                            {priorities.map(priority => (
                                <option
                                    key={priority.value}
                                    value={priority.value}
                                >
                                    {priority.label} – {priority.description}
                                </option>
                            ))}
                        </select>

                        <p className="sc-helper">
                            Choose priority according to how seriously the issue affects you.
                        </p>
                    </div>

                    <div className="sc-field">
                        <label htmlFor="description">Describe your issue *</label>

                        <textarea
                            id="description"
                            name="description"
                            placeholder="Explain the problem in detail so our team can understand and resolve it..."
                            value={form.description}
                            onChange={handleChange}
                            rows={5}
                            maxLength={1000}
                            required
                        />

                        <span className="sc-character-count">
                            {form.description.length}/1000 characters
                        </span>
                    </div>
                </section>

                <div className="sc-submit-area">
                    <div className="sc-submit-note">
                        <CheckCircle2 size={17} />
                        Your request will be sent to the hostel management team.
                    </div>

                    <button
                        type="submit"
                        className="sc-submit-btn"
                        disabled={submitting || hostels.length === 0}
                    >
                        {submitting ? (
                            <>
                                <LoaderCircle className="sc-spin" size={18} />
                                Submitting...
                            </>
                        ) : (
                            <>
                                <Send size={17} />
                                Submit Complaint
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    )
}
