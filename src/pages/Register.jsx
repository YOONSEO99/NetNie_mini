import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { register } from "../firebase/auth"
import { db } from "../firebase/config"
import { doc, setDoc } from "firebase/firestore"

function Register() {

    const [employeeId, setEmployeeId] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [position, setPosition] = useState('')
    const [role, setRole] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleRegister = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const email = `${employeeId}@netnie.com`

            const userCredential = await register(email, password)
            const uid = userCredential.user.uid

            await setDoc(doc(db, 'users', uid), {
                employeeId,
                name,
                position,
                role,
                email,
                createdAt: new Date()
            })

            navigate('/')
        } catch (err) {
            setError('Failed to register!')
            console.error(err)
        }
    }

    return (
        <div className="bg-[#0A0E18] min-h-screen flex items-center justify-center">
            <div className="bg-[#0E141C] border border-[#182230] rounded-2xl p-8 w-full max-w-md">

                {/* 로고 */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-9 h-9 bg-[#BAC8D8] rounded-xl flex items-center justify-center font-bold text-[#0C1018] text-sm">
                        N
                    </div>
                    <span className="text-[#F2F6FA] font-bold text-xl">NetNie_mini</span>
                </div>

                <h1 className="text-[#F2F6FA] text-2xl font-bold mb-1">Register</h1>
                <p className="text-[#4A6070] text-sm mb-8">Fill in your information</p>

                <form onSubmit={handleRegister} className="flex flex-col gap-4">

                    {/* 이름 */}
                    <div className="flex flex-col gap-2">
                        <label className="text-[#BAC8D8] text-sm font-medium">Name</label>
                        <input
                            type="text"
                            placeholder="Input your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="bg-[#182230] border border-[#1E2A35] rounded-xl px-4 py-3 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
                        />
                    </div>

                    {/* 사번 */}
                    <div className="flex flex-col gap-2">
                        <label className="text-[#BAC8D8] text-sm font-medium">Employee ID</label>
                        <input
                            type="text"
                            placeholder="Input your Employee ID"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            className="bg-[#182230] border border-[#1E2A35] rounded-xl px-4 py-3 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
                        />
                    </div>

                    {/* 직급 */}
                    <div className="flex flex-col gap-2">
                        <label className="text-[#BAC8D8] text-sm font-medium">Position</label>
                        <input
                            type="text"
                            placeholder="ex) Senior Engineer"
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                            className="bg-[#182230] border border-[#1E2A35] rounded-xl px-4 py-3 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
                        />
                    </div>

                    {/* 직무 */}
                    <div className="flex flex-col gap-2">
                        <label className="text-[#BAC8D8] text-sm font-medium">Role</label>
                        <input
                            type="text"
                            placeholder="ex) Network Engineer"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="bg-[#182230] border border-[#1E2A35] rounded-xl px-4 py-3 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
                        />
                    </div>

                    {/* 비밀번호 */}
                    <div className="flex flex-col gap-2">
                        <label className="text-[#BAC8D8] text-sm font-medium">Password</label>
                        <input
                            type="password"
                            placeholder="At least 6 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="bg-[#182230] border border-[#1E2A35] rounded-xl px-4 py-3 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
                        />
                    </div>

                    {error && <p className="text-red-400 text-sm">{error}</p>}

                    <button
                        type="submit"
                        className="bg-[#BAC8D8] text-[#0C1018] font-bold py-3 rounded-xl mt-2 hover:bg-[#D0DCE8] transition-colors"
                    >
                        Register
                    </button>

                    <p className="text-[#4A6070] text-sm text-center">
                        Already have an account?{' '}
                        <span
                            onClick={() => navigate('/')}
                            className="text-[#BAC8D8] cursor-pointer hover:underline"
                        >
                            Login
                        </span>
                    </p>

                </form>
            </div>
        </div>

    )
}

export default Register